# Draws the Feel Slicer app icon (blue rounded square + stacked layer slabs, our own design)
# and saves launcher\FeelSlicer.ico with 256/64/48/32/16 px images.
Add-Type -AssemblyName System.Drawing
$out = Join-Path $PSScriptRoot "FeelSlicer.ico"

function New-IconPng([int]$s) {
  $bmp = New-Object Drawing.Bitmap $s, $s
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = "AntiAlias"; $g.Clear([Drawing.Color]::Transparent)
  # rounded square background
  $r = [single]($s * 0.22); $m = [single]($s * 0.04); $w = [single]($s - 2 * $m)
  $p = New-Object Drawing.Drawing2D.GraphicsPath
  $p.AddArc($m, $m, 2*$r, 2*$r, 180, 90); $p.AddArc($m+$w-2*$r, $m, 2*$r, 2*$r, 270, 90)
  $p.AddArc($m+$w-2*$r, $m+$w-2*$r, 2*$r, 2*$r, 0, 90); $p.AddArc($m, $m+$w-2*$r, 2*$r, 2*$r, 90, 90); $p.CloseFigure()
  $bg = New-Object Drawing.Drawing2D.LinearGradientBrush ([Drawing.PointF]::new(0, 0)), ([Drawing.PointF]::new(0, $s)), ([Drawing.Color]::FromArgb(255, 77, 141, 255)), ([Drawing.Color]::FromArgb(255, 24, 86, 214))
  $g.FillPath($bg, $p)
  # 4 isometric layer slabs (rhombus top + darker side), bottom to top
  $cx = $s / 2.0; $hw = $s * 0.30; $hh = $s * 0.13; $th = [Math]::Max(1.0, $s * 0.045)
  $top = [Drawing.Color]::FromArgb(255, 255, 255, 255); $side = [Drawing.Color]::FromArgb(255, 200, 220, 255)
  for ($i = 0; $i -lt 4; $i++) {
    $cy = $s * (0.70 - 0.11 * $i)
    $sideP = [Drawing.PointF[]]@([Drawing.PointF]::new($cx-$hw, $cy), [Drawing.PointF]::new($cx, $cy+$hh), [Drawing.PointF]::new($cx+$hw, $cy),
                                 [Drawing.PointF]::new($cx+$hw, $cy+$th), [Drawing.PointF]::new($cx, $cy+$hh+$th), [Drawing.PointF]::new($cx-$hw, $cy+$th))
    $g.FillPolygon((New-Object Drawing.SolidBrush $side), $sideP)
    $topP = [Drawing.PointF[]]@([Drawing.PointF]::new($cx-$hw, $cy), [Drawing.PointF]::new($cx, $cy-$hh), [Drawing.PointF]::new($cx+$hw, $cy), [Drawing.PointF]::new($cx, $cy+$hh))
    $g.FillPolygon((New-Object Drawing.SolidBrush $top), $topP)
  }
  $g.Dispose()
  $ms = New-Object IO.MemoryStream; $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
  return ,$ms.ToArray()
}

$sizes = 256, 64, 48, 32, 16
$pngs = foreach ($s in $sizes) { ,(New-IconPng $s) }
$fs = [IO.File]::Create($out); $bw = New-Object IO.BinaryWriter $fs
$bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
  $s = $sizes[$i]; $d = $pngs[$i]
  $bw.Write([byte]($s % 256)); $bw.Write([byte]($s % 256)); $bw.Write([byte]0); $bw.Write([byte]0)
  $bw.Write([uint16]1); $bw.Write([uint16]32); $bw.Write([uint32]$d.Length); $bw.Write([uint32]$offset)
  $offset += $d.Length
}
foreach ($d in $pngs) { $bw.Write($d) }
$bw.Close()
Write-Host "Icon saved: $out"
