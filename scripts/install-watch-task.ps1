# Register the monthly store watch (scripts/store_watch.py --report --ntfy) as task IgtStoreWatch.
#
#   powershell -ExecutionPolicy Bypass -File install-watch-task.ps1
#   powershell -ExecutionPolicy Bypass -File install-watch-task.ps1 -Remove
#
# It reads snowpeak-sale-watch's daily snapshots (no crawl) and pushes to ntfy ONLY when something is
# new since the last watch: a Snow Peak product naming the IGT that is not in the catalogue, a part no
# store lists any more, a price that moved. A quiet month pushes nothing; automation-monitor reports a
# failed run. It changes nothing in the repo -- refreshing the catalogue is done by hand.
#
# Fires on the 3rd of each month at 13:00 UTC (the owner's rule: anchor schedules to UTC), after the
# sale-watch snapshots of the 2nd. StartWhenAvailable catches a run missed while logged out.
[CmdletBinding()]
param([switch]$Remove)

$ErrorActionPreference = 'Stop'
$name = 'IgtStoreWatch'
$root = 'V:\projects\igt-planner'
$py = (Get-Command python.exe).Source

if ($Remove) {
  Unregister-ScheduledTask -TaskName $name -Confirm:$false -ErrorAction SilentlyContinue
  "removed $name"
  return
}

$user = "$env:USERDOMAIN\$env:USERNAME"
$xml = @"
<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.4" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo><Description>IGT planner: monthly Snow Peak store watch (new IGT products, unlisted parts, price moves) -> ntfy. scripts/store_watch.py</Description></RegistrationInfo>
  <Triggers>
    <CalendarTrigger>
      <StartBoundary>2027-01-03T13:00:00Z</StartBoundary>
      <Enabled>true</Enabled>
      <ScheduleByMonth>
        <DaysOfMonth><Day>3</Day></DaysOfMonth>
        <Months><January/><February/><March/><April/><May/><June/><July/><August/><September/><October/><November/><December/></Months>
      </ScheduleByMonth>
    </CalendarTrigger>
  </Triggers>
  <Principals><Principal id="Author"><UserId>$user</UserId><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <StartWhenAvailable>true</StartWhenAvailable>
    <RunOnlyIfNetworkAvailable>false</RunOnlyIfNetworkAvailable>
    <ExecutionTimeLimit>PT30M</ExecutionTimeLimit>
    <Enabled>true</Enabled>
  </Settings>
  <Actions Context="Author">
    <Exec>
      <Command>$py</Command>
      <Arguments>"$root\scripts\store_watch.py" --report --ntfy</Arguments>
      <WorkingDirectory>$root</WorkingDirectory>
    </Exec>
  </Actions>
</Task>
"@
Register-ScheduledTask -TaskName $name -Xml $xml -Force | Out-Null
# No console window on each firing (infra: every root task runs under runhidden.exe).
& 'V:\projects\tools\runhidden\wrap-tasks.ps1' -TaskName $name
"installed $name -> $py"
