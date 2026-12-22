# [2.0.0](https://github.com/maxgfr/gaussian-helper/compare/v1.2.0...v2.0.0) (2026-12-22)


### Bug Fixes

* keep normal densities and quantiles finite and refuse what is not a number ([4716501](https://github.com/maxgfr/gaussian-helper/commit/471650124a711c96cf91e77fd5b4dab653ecca6e))
* keep the mean exact next to very large, very small and identical values ([ee3e52a](https://github.com/maxgfr/gaussian-helper/commit/ee3e52acaaf6258b3a11f2242f5f8bb0c3a6e2d9))


### Continuous Integration

* read a ! after the commit type as a breaking change ([6415845](https://github.com/maxgfr/gaussian-helper/commit/6415845b3e7ff2fb23de64b298726ea1de14435d))


### BREAKING CHANGES

* A percentile, a probability or a standard deviation that is not a number is refused: `null` was read as 0 and numeric strings were converted.
* The last digits of a mean, a variance or a standard deviation can change: sums are now exact.

# [1.2.0](https://github.com/maxgfr/gaussian-helper/compare/v1.1.2...v1.2.0) (2026-12-22)


### Bug Fixes

* keep the standard deviation accurate for large values with a small spread ([d6e8e21](https://github.com/maxgfr/gaussian-helper/commit/d6e8e21ee6c64c0c1be060a8e472246948223c33))


### Features

* add percentiles ([7cff2ab](https://github.com/maxgfr/gaussian-helper/commit/7cff2ab77071522f993ad3e3e45d8f30c4a1fcc7))
* add the normal density, distribution and quantile functions ([0aebf8e](https://github.com/maxgfr/gaussian-helper/commit/0aebf8edb57fb7b6d2b63e924eae4d4a3994d995))
* add the variance and z-scores ([acce9d6](https://github.com/maxgfr/gaussian-helper/commit/acce9d6cad1ec4905eeb5e13f63fd552eb4537e8))

## [1.1.2](https://github.com/maxgfr/gaussian-helper/compare/v1.1.1...v1.1.2) (2026-12-22)


### Bug Fixes

* handle extreme, identical and missing values as documented ([c500970](https://github.com/maxgfr/gaussian-helper/commit/c500970441c1cc543214c43602292fffe9079af1))

## [1.0.3](https://github.com/maxgfr/gaussian-helper/compare/v1.0.2...v1.0.3) (2022-12-08)


### Bug Fixes

* readme.md ([3259f54](https://github.com/maxgfr/gaussian-helper/commit/3259f54ab062a91e0c5fec0af2f7a313cb723c9e))
* readme.md ([f866e5f](https://github.com/maxgfr/gaussian-helper/commit/f866e5f05a5684f427a4c5355170c71740536139))

## [1.0.2](https://github.com/maxgfr/gaussian-helper/compare/v1.0.1...v1.0.2) (2022-12-07)


### Bug Fixes

* tu ([c871cb4](https://github.com/maxgfr/gaussian-helper/commit/c871cb40c8c121808cbf2e1d7d6f02fec6d23504))

## [1.0.1](https://github.com/maxgfr/gaussian-helper/compare/v1.0.0...v1.0.1) (2022-12-07)


### Bug Fixes

* tu ([4e60f36](https://github.com/maxgfr/gaussian-helper/commit/4e60f361dd646b6cdaaeb49db07cc5e3d13d7523))

# 1.0.0 (2022-12-07)


### Features

* v1 ([9e36179](https://github.com/maxgfr/gaussian-helper/commit/9e361796a86d991598065fca3e47bbf4c8d58ab2))
