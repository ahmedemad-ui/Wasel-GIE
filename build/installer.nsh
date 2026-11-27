; Wasel GIE – branded installer (colors, texts, no "who to install for" page)
!macro customHeader
  !define MUI_BGCOLOR "151B1D"
  !define MUI_TEXTCOLOR "FFFFFF"
  !define MUI_INSTFILESPAGE_COLORS "E6ECEE 1B2326"
  !define MUI_INSTFILESPAGE_PROGRESSBAR "colored"
  !define MUI_FINISHPAGE_TITLE "Wasel is ready"
  !define MUI_FINISHPAGE_TEXT "Everything is installed.$\r$\n$\r$\nSign in with your GIE Google account and your verified contacts will be waiting for you.$\r$\n$\r$\nUpdates install themselves from now on."
  !define MUI_FINISHPAGE_RUN_TEXT "Open Wasel now"
  BrandingText "Wasel GIE  ·  Developed by Ahmed Emad"
!macroend

!macro customInstallMode
  StrCpy $isForceCurrentInstall "1"
!macroend

!macro customWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Welcome to Wasel"
  !define MUI_WELCOMEPAGE_TEXT "GIE's outreach hub.$\r$\n$\r$\n•  Verified sponsor contacts for every project$\r$\n•  Emails that fill in each person's details$\r$\n•  Fresh data every week$\r$\n$\r$\nClick Install to set it up. It only takes a few seconds."
  !insertmacro MUI_PAGE_WELCOME
!macroend
