// Feel Slicer 실행 파일(Feel Slicer.exe)의 원본 코드.
// 하는 일: 같은 폴더의 server.ps1(앱 서버)을 검은 창 없이 켜고, 작업 표시줄 오른쪽 아래(알림 영역)에
// Feel Slicer 아이콘을 띄운다. 아이콘을 더블클릭하면 앱 창을 다시 열고, 우클릭 → 종료로 서버까지 끈다.
// 만들기: launcher\build.bat (Windows에 기본으로 들어 있는 C# 컴파일러 csc.exe 사용)
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading;
using System.Windows.Forms;

static class FeelSlicer
{
    static Process server;
    static NotifyIcon tray;
    static string baseDir = AppDomain.CurrentDomain.BaseDirectory;

    [STAThread]
    static void Main()
    {
        Application.EnableVisualStyles();
        string script = Path.Combine(baseDir, "server.ps1");
        if (!File.Exists(script))
        {
            MessageBox.Show("server.ps1 파일을 찾을 수 없습니다.\n\n압축을 완전히 푼 뒤, 폴더 안의 Feel Slicer.exe를 실행해 주세요.",
                "Feel Slicer", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return;
        }

        // 이미 켜져 있으면 server.ps1이 앱 창만 열고 바로 끝난다 → 이 실행 파일도 같이 끝난다.
        bool first;
        using (var once = new Mutex(true, "FeelSlicerLauncher", out first))
        {
            if (!first) { RunServerScript(false); return; }

            server = RunServerScript(true);
            if (server == null) return;

            tray = new NotifyIcon();
            try { tray.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { tray.Icon = SystemIcons.Application; }
            tray.Text = "Feel Slicer 실행 중";
            var menu = new ContextMenuStrip();
            menu.Items.Add("Feel Slicer 열기", null, (s, e) => RunServerScript(false));
            menu.Items.Add("종료", null, (s, e) => Quit());
            tray.ContextMenuStrip = menu;
            tray.DoubleClick += (s, e) => RunServerScript(false);
            tray.Visible = true;
            tray.ShowBalloonTip(4000, "Feel Slicer", "실행 중입니다. 끄려면 이 아이콘을 우클릭 → 종료", ToolTipIcon.Info);

            // 서버가 스스로 끝나면(이미 실행 중이었거나 오류) 아이콘도 정리
            var watch = new System.Windows.Forms.Timer { Interval = 1000 };
            watch.Tick += (s, e) => { if (server.HasExited) Quit(); };
            watch.Start();

            Application.Run();
        }
    }

    // server.ps1 실행. 서버가 이미 있으면 이 스크립트는 앱 창만 열고 끝난다.
    static Process RunServerScript(bool keep)
    {
        try
        {
            var psi = new ProcessStartInfo("powershell.exe",
                "-NoProfile -ExecutionPolicy Bypass -File \"" + Path.Combine(baseDir, "server.ps1") + "\"")
            {
                WorkingDirectory = baseDir,
                UseShellExecute = false,
                CreateNoWindow = true,
                WindowStyle = ProcessWindowStyle.Hidden
            };
            return Process.Start(psi);
        }
        catch (Exception ex)
        {
            if (keep) MessageBox.Show("Feel Slicer를 시작하지 못했습니다.\n\n" + ex.Message, "Feel Slicer",
                MessageBoxButtons.OK, MessageBoxIcon.Error);
            return null;
        }
    }

    static void Quit()
    {
        try
        {
            if (server != null && !server.HasExited)
            {
                // 서버와 그 아래에서 돌던 슬라이싱 엔진까지 함께 종료
                var kill = new ProcessStartInfo("taskkill", "/T /F /PID " + server.Id) { CreateNoWindow = true, UseShellExecute = false };
                using (var k = Process.Start(kill)) k.WaitForExit(5000);
            }
        }
        catch { }
        if (tray != null) { tray.Visible = false; tray.Dispose(); }
        Application.Exit();
    }
}
