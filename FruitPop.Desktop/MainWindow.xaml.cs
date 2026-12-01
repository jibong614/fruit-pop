using System.IO;
using System.Windows;
using System.Windows.Media;
using Microsoft.Web.WebView2.Core;

namespace FruitPop.Desktop;

public partial class MainWindow : Window
{
    private const string GameHost = "fruitpop.localhost";

    private const string GameUrl = "https://" + GameHost + "/index.html";
    private readonly MediaPlayer music = new() { Volume = 0.35 };
    private bool musicRequested;

    public MainWindow()
    {
        InitializeComponent();
        music.MediaOpened += (_, _) =>
        {
            if (musicRequested)
                GameView.CoreWebView2?.PostWebMessageAsString("bgm:playing");
        };
        music.MediaEnded += (_, _) =>
        {
            if (!musicRequested)
                return;

            music.Position = TimeSpan.Zero;
            music.Play();
        };
        music.MediaFailed += (_, _) =>
        {
            musicRequested = false;
            music.Close();
            GameView.CoreWebView2?.PostWebMessageAsString("bgm:error");
        };
    }

    private async void InitializeGame(object sender, RoutedEventArgs e)
    {
        Loaded -= InitializeGame;
        var webRoot = Path.Combine(AppContext.BaseDirectory, "Web");
        if (!File.Exists(Path.Combine(webRoot, "index.html")))
        {
            Status.Text = "게임 파일이 없습니다. 실행 ZIP 전체를 풀고 FruitPop.exe를 다시 열어 주세요.";
            return;
        }

        var profile = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "FruitPop", "WebView2");

        try
        {
            var environment = await CoreWebView2Environment.CreateAsync(userDataFolder: profile);
            await GameView.EnsureCoreWebView2Async(environment);

            var browser = GameView.CoreWebView2;
            browser.SetVirtualHostNameToFolderMapping(GameHost, webRoot, CoreWebView2HostResourceAccessKind.Deny);
            browser.NavigationCompleted += (_, navigation) =>
            {
                if (navigation.IsSuccess)
                {
                    Status.Visibility = Visibility.Collapsed;
                    GameView.Visibility = Visibility.Visible;
                    GameView.Focus();
                }
                else
                {
                    GameView.Visibility = Visibility.Hidden;
                    Status.Visibility = Visibility.Visible;
                    Status.Text = $"게임 화면을 불러오지 못했습니다. ({navigation.WebErrorStatus})";
                }
            };
            browser.WebMessageReceived += HandleMusicMessage;
            await browser.AddScriptToExecuteOnDocumentCreatedAsync(
                $"if (location.href === '{GameUrl}') window.fruitPopDesktopMusic = true;");
            browser.Navigate(GameUrl);
        }
        catch (WebView2RuntimeNotFoundException)
        {
            Status.Text = "Microsoft Edge WebView2 Runtime을 설치한 후 FruitPop.exe를 다시 열어 주세요.";
        }
        catch (Exception error) when (IsLoaded)
        {
            Status.Text = $"게임을 시작하지 못했습니다. ({error.Message})";
        }
        catch (Exception)
        {
            // The window was closed while WebView2 was starting.
        }
    }

    private void HandleMusicMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (e.Source != GameUrl)
            return;

        var message = e.TryGetWebMessageAsString();
        const string volumePrefix = "bgm:volume:";
        if (message.StartsWith(volumePrefix, StringComparison.Ordinal))
        {
            if (int.TryParse(message.AsSpan(volumePrefix.Length), out var percent) && percent is >= 0 and <= 100)
                music.Volume = percent / 100.0;
            return;
        }

        if (message.StartsWith("bgm:play", StringComparison.Ordinal))
        {
            var mode = message.EndsWith(":switch", StringComparison.Ordinal) ? "switch" : "basic";
            var file = Path.Combine(AppContext.BaseDirectory, "Web", "assets", $"bgm-{mode}.mp3");
            musicRequested = true;
            if (music.Source is null || !string.Equals(music.Source.LocalPath, file, StringComparison.OrdinalIgnoreCase))
            {
                music.Stop();
                music.Close();
                music.Open(new Uri(file));
                music.Play();
            }
            else
            {
                music.Play();
                if (music.NaturalDuration.HasTimeSpan)
                    GameView.CoreWebView2?.PostWebMessageAsString("bgm:playing");
            }
            return;
        }

        if (message == "bgm:pause")
        {
            musicRequested = false;
            music.Pause();
        }
    }

    protected override void OnClosed(EventArgs e)
    {
        musicRequested = false;
        music.Close();
        GameView.Dispose();
        base.OnClosed(e);
    }
}
