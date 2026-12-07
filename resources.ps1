# Samples the DSH desktop process tree for the resource panel.
# One compact JSON object per line, roughly every two seconds, until the host
# closes the pipe. Kept as a long-lived child so the panel pays the PowerShell
# startup cost once instead of on every refresh.
$ErrorActionPreference = 'SilentlyContinue'
$name = 'DeepSeek Harness.exe'

while ($true) {
  $procs = Get-CimInstance Win32_Process -Filter "Name='$name'"
  $os = Get-CimInstance Win32_OperatingSystem

  $list = @()
  foreach ($p in $procs) {
    $list += [ordered]@{
      pid  = [int]$p.ProcessId
      ppid = [int]$p.ParentProcessId
      mem  = [int64]$p.WorkingSetSize
      k    = [int64]$p.KernelModeTime
      u    = [int64]$p.UserModeTime
      cmd  = [string]$p.CommandLine
    }
  }

  [ordered]@{
    ticks = [DateTimeOffset]::Now.ToUnixTimeMilliseconds()
    total = [int64]$os.TotalVisibleMemorySize * 1024
    free  = [int64]$os.FreePhysicalMemory * 1024
    procs = $list
  } | ConvertTo-Json -Depth 5 -Compress

  [Console]::Out.Flush()
  Start-Sleep -Milliseconds 2000
}
