; Wasel GIE – branded installer.
; Interface defines must come before MUI pages are created, so they live at the top level of this file.
!define MUI_BGCOLOR "151B1D"
!define MUI_TEXTCOLOR "FFFFFF"
!define MUI_INSTFILESPAGE_COLORS "E6ECEE 1B2326"
!define MUI_INSTFILESPAGE_PROGRESSBAR "colored"
!define MUI_FINISHPAGE_TITLE "Wasel is ready"
!define MUI_FINISHPAGE_TEXT "Everything is installed.$\r$\n$\r$\nSign in with your GIE Google account and your verified contacts will be waiting for you.$\r$\n$\r$\nUpdates install themselves from now on.$\r$\n$\r$\nDeveloped by Ahmed Emad"
!define MUI_FINISHPAGE_RUN_TEXT "Open Wasel now"

!macro customInstallMode
  StrCpy $isForceCurrentInstall "1"
!macroend

!macro customWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Welcome to Wasel"
  !define MUI_WELCOMEPAGE_TEXT "GIE's outreach hub.$\r$\n$\r$\n•  Verified sponsor contacts for every project$\r$\n•  Emails that fill in each person's details$\r$\n•  Fresh data every week$\r$\n$\r$\nClick Next to set it up. It only takes a few seconds.$\r$\n$\r$\nDeveloped by Ahmed Emad"
  !insertmacro MUI_PAGE_WELCOME
!macroend

; Finish page: same as electron-builder's, plus readable (white) text for the "Open Wasel now" checkbox on the dark background.
!macro customFinishPage
  Function StartApp
    ${if} ${isUpdated}
      StrCpy $1 "--updated"
    ${else}
      StrCpy $1 ""
    ${endif}
    ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" "$1"
  FunctionEnd
  !define MUI_FINISHPAGE_RUN
  !define MUI_FINISHPAGE_RUN_FUNCTION "StartApp"
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW WaselFinishShow
  !insertmacro MUI_PAGE_FINISH
  ; defined after the page so the MUI checkbox variable exists
  Function WaselFinishShow
    ; Windows visual styles ignore custom text colors on checkboxes, so turn the theme off for this one control.
    System::Call 'UXTHEME::SetWindowTheme(p $mui.FinishPage.Run, w " ", w " ")'
    SetCtlColors $mui.FinishPage.Run "FFFFFF" "151B1D"
    CreateFont $0 "Segoe UI" 10 600
    SendMessage $mui.FinishPage.Run ${WM_SETFONT} $0 1
  FunctionEnd
!macroend
