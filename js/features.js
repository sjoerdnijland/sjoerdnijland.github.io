// Site feature switches. Flip `shop` back on when the book is out:
// it restores the reader paywall (chapters 9+ for purchase, EPUB), the
// shop rewards (🎁, review discount, commissary) and the pre-order links.
// While it is off, joining the Fold after chapter 1 opens the whole online edition.
window.TU_FEATURES = Object.assign({ shop: false }, window.TU_FEATURES || {});
