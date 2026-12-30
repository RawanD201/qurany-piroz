// Which platform is reading the page — the single source of truth for it across the site.
//
// It exists because the answer decides what the download area shows: only the App Store button on
// an iPhone or iPad, only the Play Store button on Android, only the installer on Windows, and
// none of them anywhere else, since those are the only platforms the app is built for. Getting
// that wrong is visible on the front page, so the detection lives in one file rather than being
// copied into each page that needs it.

(function () {
  'use strict';

  var isAndroid = /android/i.test(navigator.userAgent);

  // The second half of this catches iPadOS 13+, which reports itself as a Mac and can only be
  // told apart from a real one by its touch points. That test also matches a desktop browser
  // emulating a phone, so an explicit Android user agent wins over it — otherwise an Android
  // reader is treated as both, and both buttons get hidden.
  var isIOS = !isAndroid && (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );

  // A car's own screen is an Android tablet to a browser: a BYD's says «Android 10» and nothing of
  // the car, so this is as near as a page can come to «opened in a car». Android browsers write
  // "Mobile" on a phone and leave it out on a tablet; one that writes it everywhere is caught by
  // the size at which Android itself starts to call a screen a tablet's.
  var isAndroidTablet = isAndroid && (
    !/mobile/i.test(navigator.userAgent) ||
    Math.min(screen.width, screen.height) >= 600
  );

  // An Xbox says «Windows NT» as well, and has nowhere to put an installer.
  var isWindows = /Windows NT/.test(navigator.userAgent) && !/Xbox/.test(navigator.userAgent);

  window.QPPlatform = {
    isAndroid: isAndroid,
    isAndroidTablet: isAndroidTablet,
    isIOS: isIOS,
    isWindows: isWindows,

    /// True on the platforms the app actually ships for. Anything else — a Mac, a console, some
    /// other phone OS — has nothing to download.
    isSupported: isAndroid || isIOS || isWindows,

    /// Shows the download button that belongs to this reader's platform and hides the others.
    /// On anything else all of them go, and `unsupportedNoteId` (if the page has one) takes their place
    /// saying why. Every id is optional, so a page can opt into whichever parts it has.
    applyDownloadVisibility: function (ids) {
      ids = ids || {};

      var show = function (id, visible) {
        if (!id) return;
        var element = document.getElementById(id);
        if (element) element.hidden = !visible;
      };

      show(ids.iosButtonId, isIOS);
      show(ids.androidButtonId, isAndroid);
      show(ids.windowsButtonId, isWindows);
      show(ids.carButtonId, isAndroidTablet);
      show(ids.unsupportedNoteId, !isAndroid && !isIOS && !isWindows);
    }
  };
})();
