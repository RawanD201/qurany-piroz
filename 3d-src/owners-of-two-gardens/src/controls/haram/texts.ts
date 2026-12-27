// The words of the controls, the same as in the Haram explorer (haram-src/src/i18n/locales).

export interface ControlTexts {
  desktopHint: string;
  mouseLook: string;
  mouseLookHint: string;
  mouseLookFailed: string;
  walkFaster: string;
  zoom: string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
  desktopMove: string;
  desktopLook: string;
  desktopWalk: string;
  desktopZoom: string;
  touchMove: string;
  touchLook: string;
  touchZoom: string;
  speed: string;
  sensitivity: string;
  reverseDrag: string;
  cantWalk: string;
}

const TEXTS: Record<'en' | 'ckb' | 'ar', ControlTexts> = {
  en: {
    desktopHint: 'W A S D to move · drag to look · double-click to walk',
    mouseLook: 'Mouse look',
    mouseLookHint: 'Mouse look is on — press Esc to release the pointer.',
    mouseLookFailed: 'Mouse look is not available here. Click and drag to look around instead.',
    walkFaster: 'Walk faster',
    zoom: 'Zoom',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    zoomReset: 'Zoom {level}× — reset to normal view',
    desktopMove: 'Move with W A S D or the arrow keys. Hold Shift to walk faster.',
    desktopLook: 'Click and drag to look around, or turn on mouse look.',
    desktopWalk: 'Double-click the ground to walk there.',
    desktopZoom: 'Zoom with the mouse wheel, a trackpad pinch, the + and − keys or the buttons.',
    touchMove: 'Use the joystick at the bottom left to walk.',
    touchLook: 'Drag anywhere else on the screen to look around.',
    touchZoom: 'Pinch with two fingers, or use the + and − buttons, to zoom.',
    speed: 'Walking speed',
    sensitivity: 'Look sensitivity',
    reverseDrag: 'Reverse drag direction',
    cantWalk: 'There is no way to walk there from here.',
  },
  ckb: {
    desktopHint: 'W A S D بۆ جووڵە · ڕاکێشان بۆ سەیرکردن · دوو کرتە بۆ ڕۆیشتن',
    mouseLook: 'سەیرکردن بە ماوس',
    mouseLookHint: 'سەیرکردن بە ماوس هەڵکراوە — بۆ ئازادکردنی نیشاندەر Esc دابگرە.',
    mouseLookFailed: 'سەیرکردن بە ماوس لێرە بەردەست نییە. لە جیاتی ئەوە کرتە بکە و ڕایبکێشە بۆ سەیرکردنی دەوروبەر.',
    walkFaster: 'خێراتر بڕۆ',
    zoom: 'زووم',
    zoomIn: 'نزیککردنەوە',
    zoomOut: 'دوورخستنەوە',
    zoomReset: 'زووم {level}× — گەڕانەوە بۆ دیمەنی ئاسایی',
    desktopMove: 'بە W A S D یان کلیلە تیرەکان بجووڵێ. Shift دابگرە بۆ ئەوەی خێراتر بڕۆیت.',
    desktopLook: 'کرتە بکە و ڕایبکێشە بۆ سەیرکردنی دەوروبەر، یان سەیرکردن بە ماوس هەڵبکە.',
    desktopWalk: 'دوو کرتە لەسەر زەوی بکە تا بڕۆیتە ئەوێ.',
    desktopZoom: 'بە ویلی ماوس، کۆکردنەوەی پەنجە لەسەر تڕاکپاد، کلیلەکانی + و − یان دوگمەکان زووم بکە.',
    touchMove: 'بۆ ڕۆیشتن جۆیستیکەکەی خوارەوەی لای چەپ بەکاربهێنە.',
    touchLook: 'لە هەر شوێنێکی تری شاشەکە پەنجە ڕابکێشە بۆ سەیرکردنی دەوروبەر.',
    touchZoom: 'بۆ زووم، بە دوو پەنجە کۆی بکەرەوە یان بڵاوی بکەرەوە، یان دوگمەکانی + و − بەکاربهێنە.',
    speed: 'خێراییی ڕۆیشتن',
    sensitivity: 'هەستیاریی سەیرکردن',
    reverseDrag: 'پێچەوانەکردنەوەی ئاراستەی ڕاکێشان',
    cantWalk: 'لێرەوە هیچ ڕێگەیەک نییە بۆ ئەوەی بە پێ بچیتە ئەوێ.',
  },
  ar: {
    desktopHint: 'W A S D للحركة · اسحب للنظر · انقر مرتين للمشي',
    mouseLook: 'النظر بالفأرة',
    mouseLookHint: 'النظر بالفأرة مفعّل — اضغط Esc لتحرير المؤشر.',
    mouseLookFailed: 'النظر بالفأرة غير متاح هنا. انقر واسحب للنظر حولك بدلًا من ذلك.',
    walkFaster: 'المشي السريع',
    zoom: 'التكبير',
    zoomIn: 'تكبير',
    zoomOut: 'تصغير',
    zoomReset: 'التكبير {level}× — العودة إلى العرض العادي',
    desktopMove: 'تحرّك بمفاتيح W A S D أو بمفاتيح الأسهم. واضغط مع الاستمرار على Shift لتمشي أسرع.',
    desktopLook: 'انقر واسحب للنظر حولك، أو شغّل «النظر بالفأرة».',
    desktopWalk: 'انقر نقرًا مزدوجًا على الأرض لتمشي إليها.',
    desktopZoom: 'كبّر أو صغّر بعجلة الفأرة، أو بضمّ الإصبعين على لوحة اللمس، أو بمفتاحي + و−، أو بالأزرار.',
    touchMove: 'استخدم عصا التحكم في أسفل اليسار للمشي.',
    touchLook: 'اسحب في أي مكان آخر من الشاشة للنظر حولك.',
    touchZoom: 'باعِد بين إصبعين أو قرّبهما، أو استخدم زرّي + و−، للتكبير والتصغير.',
    speed: 'سرعة المشي',
    sensitivity: 'حساسية النظر',
    reverseDrag: 'عكس اتجاه السحب',
    cantWalk: 'لا يوجد طريق للمشي إلى هناك من هنا.',
  },
};

export function controlTexts(language: string): ControlTexts {
  const code = language.toLowerCase().split('-')[0];
  return code === 'ckb' || code === 'ku' ? TEXTS.ckb : code === 'ar' ? TEXTS.ar : TEXTS.en;
}
