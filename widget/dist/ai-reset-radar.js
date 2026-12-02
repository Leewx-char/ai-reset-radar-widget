// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-blue; icon-glyph: sync-alt;
/**
 * AI Reset Radar — iPhone Medium Widget for Scriptable
 * Monitors official ad-hoc quota reset announcements for Codex, Antigravity, and Claude.
 *
 * Data source: AIHOT Free Public REST API (https://aihot.news)
 * Icons: @lobehub/icons (embedded 84x84 Retina PNGs)
 * License: MIT (non-commercial / personal use per AIHOT API terms)
 *
 * Optional Widget Parameters (comma-separated):
 *   - (empty)     : Minimal Light Liquid Glass + OpenAI knot icon for Codex (Default)
 *   - codex-icon  : Use Codex blue-purple icon instead of OpenAI knot
 *   - dark        : Dark Liquid Glass appearance
 */


const EMBEDDED_ICONS = {
  "openai": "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",
  "codex-color": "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",
  "claude-color": "iVBORw0KGgoAAAANSUhEUgAAAFQAAABUCAYAAAAcaxDBAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAABYESURBVHhe7V0JlBzFeRYGbOyAjU0wsSHGxMYOjo1JnODY2BbGB4Rb0nRVde/qIo5scISO3a7q7llphMT1guG9kIQrsQ0kIY44bBPOOEE2GBRAwCLtTh9z9Kx2dSEkLgkhIWnyvurppbe2Z3b2lvz43vvfoumq6jr++q/6q5kyZRzgmuzjlax+X9nWNwSC5AsWe6i3w7ixsy1zklr2XTQBX5Bfv3H1JdVK1qiu72ipbsrNrL525dxqT1bf6LXPOFUtPxoUbPY3Gzpa/2nt4ul/rD77nUC3SZZvWz676gs6gDxOq9tXzKm6nPyPWmckwC4Is8Y9Ly2bVd2+fHZ1w5LW3V3tGUMtd1CjYLFzepe0VIs2GzShoILFqqGj73d55gtq3eHCNclDO6++pBpgsQSt4r0lW38jaKefUssetPA5uRPcggGqkxnTy1fMqnqc3KrWHQ6Kpn5yyWb7kguHd758xWzshAfV8gctPE5ymDB1EpNUdvRqYNEdxbZpH1XrNwufkxvS3gNZ7YuxESkHBDxO/2rj0tZBA1XpZchYi9hq/WbhC9LVt6RlULtbMcmc3KCWP2jRYxkf9jh5HVyoDjZJ6zsMbNHecPbsI9Q2hsL6RZn3+5xshAWhtgsF5XPyfbXOQQ3PpI+8BDmZMpFJktwkyCy1/lDwnczxnqBvluyBiwblBK71TPottc5BDZ/rp1eyxv56mj6mDUtbq65JO9X6QwEWAqwFULI9+T5O3/at6X+k1mkGBZv9sLej5Wafk5u2LGu9uXvxjANnYfIm+XvYoo24FBy1aWlrNeDsO2r9RgjMzFQ4C4E1sD2IAI+TvjA3dVhiZM288z9QstnPYJ1A0UFsvH7V3GrJZlu9xfrvq+UnBV2XaUcWLbYetqE6kUnavGxm1TXJf6v1G8HlmUykzQe2BY73BXlSLd8Iwfxz3ley2apXVsyRCxy3FZlgs6p5rq1U60wa3HYyY8uymQM6qlLN0K96NmvaHXUt7QdS+Sht4TeP0zvU8vWwUtMOLQj6YJpXB8IOwIIHFmlR604aXE7+F5PaaOtDObkmuV2tWw8e15ZECm1wOx6ni9Xy9RAI+p/Y5mo7Sdq0VNq1XdUpUw5R608KEAgJHX2AR6MStHXRZrvWLaZ/qNZPg8e1G2FFJNvo1/CCnaWWT4Mn6C3bVzSeTJDcCRb9Z7X+qPDCoszxm3ItZ5Zsdur2FcaJ6vOhkDczN8GQr8elscvomuQmtW4aPEH/A1yfbAOL4nGyCwETtbyKPCc5bPNAsRLSCLLaFeQCtY0RA5NZtvUyOAJcVrb13T1Z45l1beQv1LL1kLcuPqZgsW09KYZ4ckJKlr7bayJeCtdS9cZ6O1oQxXJzuSnvUcsn4ZraPHBdox0Tk5TtnO5caxkfVtsZEfILp32sYNEXYwUABYKObM7NrPZkjbd8i85T69SDZ5LLpLuZ0nFQrFW9dvJjta4Kj5PnVbcz4lhyt1o2ia62zFkwtzBR6vtVikKNCLRoTSu5IeFxuuKNq+bKxtXBh44h5UvJorc9NP+c96l1VVRzufd4nKxVOStJpWgHvI1Iklo/RldOe6/HaY/K7VKxcZpVy8foEtonyjbbCjOunuhJjg9bvWBRL8i1fFBta8QAB6aZJzHBrIAsCh39mRfNzGfV+iq8tsxZmFDVw0kOBBOT59q/qXVjlGx2nCfIDjVWgHYDi56vlgfWzJt3eEGwZ7ZEZtWg96p9wGKFjr6zqy3zObWtUcEX5BtY0UZ2JDoAW62S1bfD7lTbUOGa5L5Gfj5ESmjr+7r5jD9R6wJpbmdNHr7tZdPlr8fJT4fy2vrbslikiHgmo7YzakCGeoLuDRsoExBWHbIJXFK02FVqO0kgmg7FpgY2+tuKudRMl4dwUyE/k4vcg8gVJ6VVuamHqeW7zcwCWBCqm1qPMPGumblGbWfM4JrUfPXKOVK+NVphPAOnoENlR3/46XbtD9S2Yric3NCIY8B9MjTXrp2m1vWFNgdbN1keSjItSh8rIVU8pBGYouYsDMsNHhE8Tv5uw5JWHILVnYQkoWMVR6+4gp6ptgXAjCpabFtaPFMOrmZQ5zn5pVrX43SQlxR5SGTAzpBKyGleCWFsJYv1PT8/c2yynXFDYNHvVrKGH22fdKXS30EeeS0I4ZUclhqVz/PM4qG4FNzl88zpyXqeoLepijLiUI3EZaqadmgg6NM1335Q2yqBg9FXr52ckXzXuOP/5p/zwZLNfoqOylBZSudiwjPISdieZVt/4DnFg4H54wtSVO3JJGFr5zl5OFkPWzsZaZK2scWq+Tby+bhMnms3DuWjxwRZDPsXsjb5nglFUdA5laz+uur+1SMpArLGBp9nzku20801onJbkjBZmHCX06/GdTxOnorCdFEZLKzLyZbOttbfk222aWSLtCEb7yIQFl26xJxOfohuHaenhI7+JLbtkAqLR65h35J+K6A/cuOa2uq02GZMWDTX1H4Vl/c57UZb8XPpKHDyhOxTO/1U6Oivq0Z/GqG/qFuyWSmYP4bG+2iAeGLJZtdiAOhcw0lNWAGhw36NwaMNyC0ohHochd9hFsV2qcdpX1KZyaNkTq7As6LFnqtp/EHtqAS52ZNt2dulyOgDAr5Jv17J6i80w60gyMaKY2wr1BSJy8mdmAi1XExRpIotku8S9NWkGVQ7EfiJL+jPh4q7qm12mZps84AE/PmyrV8dZo39m3L1/XUQBg2uk9wk6FJfkC+WbX1vPS6tcf8jeWvmMb4gewZki3AixQnkajOTCe6FpYIFUMdwQKLA6VdDx1gTcavecJDQzlIecrLZ43S/+jwmcL3PyXafE+ZzurvexDdDtbyrnjELyU0Ebp33pcNLlr4CkfpGCgcEl7CZcBom0eNkp8dJ3YkfimA/R346OVvt82iAxAv1t3GBb7EvV7LG081wazNUz/9vhvBu6X2Z2v1qP5vFK7nZR4eOcVrBorRosVxB0LsDi3aVHdYbOvp1saIdV0SWAF1WyRp7wR2jndSRUtnWsRN2F6zMp9U+qqjmph62Kdt6UsEhZ5ds1la02Z2BRZ8tWHQrxA9kP2xr/IXIgpUDubxxaeubgTlBJ6QBJ3/5jmwd2hIYa4pOVrWr1X4B651Zx5cd/eySrTslm97nC1YMLLoHig71YD3AwYBoqie/MR6c7fuc/EJtf9wA2QpLAHbkUHbrWBLeF1i0B+4uktmgOEuWflnJ1m8vWKyzYNEdsIVjroMFAkuiURw4jaJTA+1yddzjjm5BvlFx9LXgVnR8vCdWvgNWgqC/DQTZii0KeQp7uJb1POzJS5KMWUgHg+4Kc7OPloME97x87fdOgBuG8x91EsYaTy3KvL/ssOulDdlkWHCkJL00i8n3YNsOFS1rRJh4TGDM0bWzp519Ha3PuKb2Azm4gqV/peIYz4eO8aYnyBZfkCAQ9FlkfQSC3AtPxLPoj3yLZgNOL4U9iFz6fHvmKz6npwS85YRwwUVHh7nZRww3wwKphxVH96Rh3oTLOJGEyQN3I4wYK6LoTIzuKFpsddHRfxTa+sWFrJKggUmMtx+OO9AAhDAqoyFsDzQGwn/jN6xQ7FMjwcDn9GX42b6gns/pGl/QxzxO7w8Evd23yLUFi/6tz+l0T+hfK3e0fLbPmnlMdaV2KN4v7VZbfxLBE3VQE0ngYiQCD5g8wXYHgvgFi95XtFlH2KGf25MbIpkCGWvNBmNjwurFsUhsAWyl+E5ScjEgp+KFwPaAwPeF9IpewTmQL+hqX5CHPE4qzRxVjCXB2kBfI3mKpDC6PxC0ULDYvZi8ImfnVbKtJw1bBHa3GSeWHbYdA8fkYKIgZ0YjqOsR2pUZKIj2dBiS0zH5+PdwFnS4hLHgHbEphMUNBN1VtOnzRYveVnb0WWEHPSXeNaPGusXTz96wtKUzEHRnFNoyZPwSLwaXqdsev4ED8RwTgo5itcGhqAtuBYFz0Z5MtYmSwiRXj+eixYQFwvvRT/SrYNFXChZ7omhRKfvK2eHnaQ0bkA99jnGaJ7SvFTg52zOpFlhkbiDoAhyQBYJdh8w13EdC6ovHtQc9Th/zBF3tcdopZaigZU+QXo+Tzb6g2zxBXvM53ekJ+pYv6N5YU2LisRBYlPEw9iNDnAYlW19WWWKcUb113uHqeA94QMuvuXXe4QgYuOaFR3UtynwksDPHIisOoqXbnH5yYGc+hyNiKChYCyCPk6CZSPtwKArzka3QEZDTPqcrceGsINhyj5OFASdzcbhXsKiGvzEVOCOeoBehf147O7W7bfqJOKlFtrM63gMS2Holmw2IxI8FxacE2O7YCUmLBdkrUET4LY0gxqTHFEW59viCbPc4We8Lus7n9Lc+p/eHjn57xdGXrFpwUWTMTzZwEho6+o2ho+8Z6hR1pISJkTHQYRrzEEuQ8ZD1MomtplfiYHa8OPDfK45RDMYyh3S4WDV76hFlRzdDx9iKKM14yM9a6s0+zyT3QrYXBN0HjsQkgGObyQ9thtBvKGNwfZ6P/GbgiBHaOis7houJTOPK+Oh4tNof9Xs7Wvb7gnTgvb0d+skwjcq2/uOizfKBxfZKLrtilnzfaGKtIHAwrKJ8O/2uOuZxQTkKiDwWh8LUDmFisTVr5+wP46hjND43CFwqM10EuS7Zl2p1yiEli36maFOjbOn/WJCxTrYT4iH2kOQF35Q26xH6L4+0BS0n3zXmyFv0M6Gj/2vsD6sdAYErcQpZcYzQt+nXPZ65tK+jZd9wBlSP0LbMpxfkH9S+JdGbazmh5OgX4Fi8aLHfIIU93sow66IQYOMFhjxFMrDa9pgA5lLZYdcgcRWdSgvMYlXjJLTQYbes1LT3dreTb+PfsYyLNXV0w2PwIJohTAQmtWDRW9R+1gNiDUWbfqvk6Fl8L6VgsU2YVIwFjAEFFY8JWx2OTk/WWONb5Fy1rVEBRx6hrV9atvU+mdcElzJlIuOkh4pjuLBDUTdvkj/ryRq7k7K11um9sCPha6uT1SzF2dYlW79r1dTBeaRDYat5yVHrHf30oq0vKNpsZUHQEpQpJjJ09M6SpePoY1iRtiFRttiFCANiFWUSbMrAQNLGyxrVss2u72z7jsxJQvph6Bibk7FR/K1l6Anf0nQ1l6rZJNok1aJqv0Lim9r/4QBeFw7sejv0c8FE6vNRwbW0L4VZ4wFchE0mciUJkwNNKlNxsvpzyDaJ61dzucOgGJIRL5TH1goEfQZlPE4eULPusCiNJjW2GNTfoahwvvWceWHjMNxkoGyzjopj7MVkNBocJid09LdxAor4Z7INj5Ob1e+U1AIrO3FVG+4sYq2xaypDgJyuQXZ1TbMOIogU1ySvIpEsiqonsk1qR8qhYxTX8YtPSfZl0oDkrdDRH2905o7fEKCIOII9ARmptpNvJ7MwuOSAsTCwD/Ncm40yJaF9Au6fzCCpXXkBx+KZL8izackUmFCkXHZZmU8XBF2GdyTlOXZCTXu/5C6e0Z8uOSkoWuzyiqPvRB6mOpAkYRCVrL4DZ9tqGwCSZCuOvivpw8dyEwlkcTmIh+T9+Oh6DPl3PEPuKOzXNCtio7z4SlfLNjj5Pjgb7fSLFZlpLU8e3nTbJsF1xGfWwqz+QMRx9bkyNi9C23jEs/XUr31tyJ3/gaLF8snkB/zFFi7arLCplkALuJzMTV5UQNs444qf416T/LxQSn8gSnC3E+W89sw5uP4Tcfg774wm2ujfEROCPGfn9WSNbeot4CSBgzBYpCqWncbXFl1O7qpp8P76tQDEXk+5R+oJejXaTU4o5Gd/Wyb7eMlmr6flSEEcVRxjXyDYn6IsLnNVsoabbC8STVGugM/Z+J+rrxHah5D9Vi+VBr9hK0mbLGvc88IC+km1jSTcdjI/cgkHtoMJzqfkbHpcuweXy+JytXudAz7+4poZE/XT+ob0yoDTzvh44+kfXnxM6OiPSg+qJkZQDuk6NeW6JNn2mANJUEg3TIvQSLcRgQ7H2BBExm1DvGjO+HpP1tiXPJDrz9msk8aCaFFs/mARZMazkkGH64c4LaiXkYLJ6zYzyxNVDsFZUnzaG5fDf9f8/+sTZccWRW58AR2NIzLxQRtsTvyOQOvayy84Tq2nYq3NjivZbCMUQVJuRtEe1gt3Va2DaL/HyQ5wT7yA2NquOePP1bK4F4W20hRUtPX1faql4Qu6DMo1qRNi/79gsX9Jlh0zYPUDi12Fl0CGwh4s2WxPmNW7C4JepJZPAyI8Aae/kQolcbqJgUJcdJsz+g39JDBJCOrG4iEyncieevfq85zcrMrmeOHkSWdi68fwTPI97JpksgXeB4VWtOjdaVcexwSeRWlPhz6raJMzNuVmf3I4Lhc+O5R2d0huRZ6pey0b3xBJKpDaRwG21ctA3pLTjgwEW5/mIcXvc2uXHJLIm5mpoaOX1e/pRXY2e3TVZdqRap1JQ7eZmQmFNcBb6b9bSR5VyyfhcXpX0mSKPvFGirgtp5aN0W2Sc1XvKCZV6yfx+PzMsWWH/Tw6RXhHBCDIU7LZalwtV+tMOLratdMqWeMt1XjHNi7bbMvayxt28hBPkK7kt5+gkFwe+feN4JraHWnfOenf+oK+UG9RAkFFT9bYL2U9j+q8GuV+DrjVN+GAuVWyWFHVvFKhNXFc4C/KHI+8qeTxRNLtbASZB2rRzfK+qDKpIClq2jODtn6MgqBnVrJGGIubKLOF7IKSVMtOGHDUKj0YJcUG3/LIm5kr1fIqcGEXiiJpr8qIlKA/UcumIfoQV3rQJtb63SlbP0Zn27SPlhz9l5j8SNGR18IG19bHFa6pLVMNbUys/I2TVWr5NHimJpIKCST/zUnTHwhwOfnZkFt/CC1etBl/7co5zyMBQn02IegyMxfWfPIBkwnuKtl6Zz0NrQKXWtWgsvy8BicL1bL1EOYuOrpo096k7Zuc1JqJtVStd8Cg5le/IqM6iclEPLTs6IVnF077mFonDYiB+py4qgyUB32WpqvlG8E1yTdhRqV5erUPEL6o1jkgAIMZ99ml8Z6YTOlNZfW+tQub/67ni3zaCUguSyokyEL5hQZz+N/1xA0QVQSB4KTgpPKATCTD1xekEokDDrV4Y+gY2zrbpvV/IKAZwFdXFRLsyloC2BfV8kMBSbP4ygOCLMmtL+1NTnbmneZ2zoTCE1orPvgiJ7NmayLA3N0248tq2aEAuaYqJAze5eQt5PSr5ZsBMv9wrJK0iWEOyaSG7ATcghsuasGJPrhvMI16svqete3k22q5ZuAJ8l9qYkQU7yRb4F6q5ZtFd1vmr7H1Yc5B+8vPwwly77DTvicKTy3KfKRks+Ublrbc0bVoZJf7o8+xkfVqvmhNQXkItKh1hgP47T1Oy8KKY1wT2sY3cwfqZI4V8M3Ros32q754TSMP65PA7yI6yZy1NfpIwACSIqBOEPpdNABSxhFvVe3GWnRqfIK+v+twTe0XsBiScQD56U1BLbXsu2gCRZt8vpLVe8GVcAwwuYFgj7vmJUepZd9Fk4Cbig8TIkMFJwWrRvD/DZkM/D/W0iqU9JRLdQAAAABJRU5ErkJggg==",
  "antigravity-color": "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"
};

// Core state reducer, formatting, and AIHOT API policy helpers.
// Pure ES6 (no Scriptable/iOS globals) so it can be unit-tested directly in Node.js
// and bundled into widget/dist/ai-reset-radar.js by widget/build.mjs.

const APP_VERSION = "1.0.0";
const AIHOT_ORIGIN = "https://aihot.news";
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const FULL_HISTORY_MIN_COOLDOWN_MS = 11 * 60 * 1000; // AIHOT full endpoint limit: 1 req / 10 min
const FULL_HISTORY_REFRESH_TTL_MS = 24 * 60 * 60 * 1000; // Refresh empty-recent fallback once a day

const PRODUCTS = [
  {
    id: "codex",
    name: "Codex",
    iconKey: "openai",
    altIconKey: "codex-color",
    recentPath: "/api/v1/codex-resets/recent",
    fullPath: "/api/v1/codex-resets",
    pageUrl: "https://aihot.news/codex-reset",
    accounts: ["@thsottiaux", "@ajambrosino"],
  },
  {
    id: "antigravity",
    name: "Antigravity",
    iconKey: "antigravity-color",
    altIconKey: "antigravity-color",
    recentPath: "/api/v1/antigravity-resets/recent",
    fullPath: "/api/v1/antigravity-resets",
    pageUrl: "https://aihot.news/antigravity-reset",
    accounts: ["@_mohansolo"],
  },
  {
    id: "claude",
    name: "Claude",
    iconKey: "claude-color",
    altIconKey: "claude-color",
    recentPath: "/api/v1/claude-resets/recent",
    fullPath: "/api/v1/claude-resets",
    pageUrl: "https://aihot.news/claude-reset",
    accounts: ["@claudedevs", "@lydiahallie"],
  },
];

function pad2(n) {
  return String(n).padStart(2, "0");
}

function parseTimestamp(iso) {
  if (!iso || typeof iso !== "string") return null;
  // Support YYYY-MM-DD (occurredOn) by anchoring to Asia/Shanghai noon so date stays stable
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const ms = Date.parse(iso + "T12:00:00+08:00");
    return Number.isNaN(ms) ? null : ms;
  }
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
}

function isSameLocalDay(msA, msB) {
  const a = new Date(msA);
  const b = new Date(msB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatTimeHM(ms) {
  const d = new Date(ms);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function formatMonthDayHM(ms, nowMs) {
  const d = new Date(ms);
  const now = new Date(nowMs);
  const mmdd = `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`;
  const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (d.getFullYear() !== now.getFullYear()) {
    return `${d.getFullYear()}/${mmdd}`;
  }
  return `${mmdd} ${hm}`;
}

function formatEstimateTime(event, nowMs) {
  const est = event.estimate || null;
  const sch = event.schedule || null;
  const fromMs = parseTimestamp((est && est.from) || (sch && sch.from));
  const throughMs = parseTimestamp((est && est.through) || (sch && sch.through));

  if (fromMs !== null) {
    if (isSameLocalDay(fromMs, nowMs)) {
      if (throughMs !== null && throughMs > fromMs && isSameLocalDay(throughMs, fromMs)) {
        return `预计 ${formatTimeHM(fromMs)}–${formatTimeHM(throughMs)}`;
      }
      return `预计 ${formatTimeHM(fromMs)}`;
    }
    return `预计 ${formatMonthDayHM(fromMs, nowMs)}`;
  }

  if (throughMs !== null) {
    if (isSameLocalDay(throughMs, nowMs)) {
      return `预计 ${formatTimeHM(throughMs)} 前`;
    }
    return `预计 ${formatMonthDayHM(throughMs, nowMs)}`;
  }

  return "待官方确认";
}

function getEffectiveStatus(event) {
  if (!event) return "none";
  if (event.presentation && event.presentation.status) {
    return event.presentation.status;
  }
  return event.status || "announced";
}

function isPendingStatus(pStatus) {
  return (
    pStatus === "announced" ||
    pStatus === "in_progress" ||
    pStatus === "expired_unconfirmed"
  );
}

function getEventSortTime(event) {
  return (
    parseTimestamp(event.updatedAt) ||
    parseTimestamp(event.confirmedAt) ||
    parseTimestamp(event.createdAt) ||
    parseTimestamp(event.occurredOn) ||
    0
  );
}

function pickPrimaryEvent(events, fallbackEvent, nowMs) {
  const list = Array.isArray(events) ? events.filter(Boolean) : [];
  const sorted = [...list].sort((a, b) => getEventSortTime(b) - getEventSortTime(a));

  // Prefer an active pending announcement (announced within 24h or landing window still upcoming)
  for (const ev of sorted) {
    const pStatus = getEffectiveStatus(ev);
    if (isPendingStatus(pStatus)) {
      const announcedMs = parseTimestamp(ev.createdAt) || parseTimestamp(ev.updatedAt);
      const estThroughMs =
        parseTimestamp(ev.estimate && ev.estimate.through) ||
        parseTimestamp(ev.estimate && ev.estimate.from) ||
        parseTimestamp(ev.schedule && ev.schedule.through) ||
        parseTimestamp(ev.schedule && ev.schedule.from);

      const announcedRecently =
        announcedMs !== null && nowMs - announcedMs <= TWENTY_FOUR_HOURS_MS;
      const upcomingWindow =
        estThroughMs !== null && estThroughMs + 2 * 60 * 60 * 1000 >= nowMs;

      if (announcedRecently || upcomingWindow || pStatus === "in_progress") {
        return ev;
      }
    }
  }

  if (sorted.length > 0) {
    return sorted[0];
  }
  return fallbackEvent || null;
}

function evaluateProductState(product, recentPayload, fallbackEvent, nowMs, meta) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  const events = recentPayload && Array.isArray(recentPayload.events) ? recentPayload.events : [];
  const primary = pickPrimaryEvent(events, fallbackEvent, now);
  const checkedAt =
    (recentPayload && recentPayload.checkedAt) ||
    (meta && meta.lastCheckedAt) ||
    null;

  const base = {
    id: product.id,
    name: product.name,
    iconKey: product.iconKey,
    altIconKey: product.altIconKey,
    pageUrl: product.pageUrl,
    checkedAt,
    stale: Boolean(meta && meta.stale),
    error: (meta && meta.error) || null,
    event: primary,
  };

  if (!primary) {
    const hasErr = Boolean(meta && meta.error);
    return {
      ...base,
      state: "unknown",
      statusText: hasErr ? "获取失败" : "暂无记录",
      timeText: "--",
      detailSummary: hasErr
        ? `数据拉取失败（${meta.error}），请检查网络后重试`
        : "近 7 日及历史快照中暂无公开重置记录",
      sourceUrl: product.pageUrl,
    };
  }

  const pStatus = getEffectiveStatus(primary);
  const latestPost = Array.isArray(primary.posts) && primary.posts.length > 0 ? primary.posts[0] : null;
  const sourceUrl = (latestPost && latestPost.url) || primary.url || product.pageUrl;
  const detailSummary =
    (latestPost && latestPost.text) ||
    primary.title ||
    primary.displayLabel ||
    "官方额度重置动态";

  // 1) Announced / In progress / Expired unconfirmed -> pending
  if (isPendingStatus(pStatus)) {
    const announcedMs = parseTimestamp(primary.createdAt) || parseTimestamp(primary.updatedAt);
    const estThroughMs =
      parseTimestamp(primary.estimate && primary.estimate.through) ||
      parseTimestamp(primary.estimate && primary.estimate.from) ||
      parseTimestamp(primary.schedule && primary.schedule.through) ||
      parseTimestamp(primary.schedule && primary.schedule.from);

    const isFreshAnnouncement =
      (announcedMs !== null && now - announcedMs <= TWENTY_FOUR_HOURS_MS) ||
      (estThroughMs !== null && estThroughMs >= now);

    if (isFreshAnnouncement || pStatus === "in_progress") {
      let statusText = "等待生效";
      if (pStatus === "in_progress") statusText = "正在生效";
      else if (pStatus === "expired_unconfirmed") statusText = "等待确认";

      return {
        ...base,
        state: "pending",
        statusText,
        timeText: formatEstimateTime(primary, now),
        detailSummary,
        sourceUrl,
      };
    }

    // Old unconfirmed announcement (>24h past window)
    const refMs = estThroughMs || announcedMs;
    return {
      ...base,
      state: "idle",
      statusText: "上次预告",
      timeText: refMs !== null ? formatMonthDayHM(refMs, now) : "--",
      detailSummary,
      sourceUrl,
    };
  }

  // 2) Confirmed or likely_completed
  const isLikely = pStatus === "likely_completed";
  const effectiveMs =
    parseTimestamp(primary.confirmedAt) ||
    (isLikely
      ? parseTimestamp(primary.estimate && primary.estimate.through) ||
        parseTimestamp(primary.estimate && primary.estimate.from)
      : null) ||
    parseTimestamp(primary.updatedAt) ||
    parseTimestamp(primary.createdAt) ||
    parseTimestamp(primary.occurredOn);

  if (effectiveMs !== null) {
    const ageMs = now - effectiveMs;
    if (ageMs <= TWENTY_FOUR_HOURS_MS && ageMs >= -10 * 60 * 1000) {
      const sameDay = isSameLocalDay(effectiveMs, now);
      let statusText = sameDay ? "今日已重置" : "24h内已重置";
      if (isLikely) {
        statusText = "预计已生效";
      }
      return {
        ...base,
        state: "active_24h",
        statusText,
        timeText: sameDay ? `${formatTimeHM(effectiveMs)} 生效` : formatMonthDayHM(effectiveMs, now),
        detailSummary,
        sourceUrl,
      };
    }

    // Older than 24h -> idle ("上次重置")
    return {
      ...base,
      state: "idle",
      statusText: "上次重置",
      timeText: formatMonthDayHM(effectiveMs, now),
      detailSummary,
      sourceUrl,
    };
  }

  return {
    ...base,
    state: "idle",
    statusText: "上次重置",
    timeText: primary.occurredOn || "--",
    detailSummary,
    sourceUrl,
  };
}

function shouldFetchFullHistory(recentPayload, cacheEntry, nowMs) {
  const events = recentPayload && Array.isArray(recentPayload.events) ? recentPayload.events : [];
  if (events.length > 0) return false;

  const entry = cacheEntry || {};
  const lastFullAttempt = entry.lastFullFetchedAt || 0;
  if (nowMs - lastFullAttempt < FULL_HISTORY_MIN_COOLDOWN_MS) {
    return false;
  }
  if (entry.fullRetryAfterUntil && nowMs < entry.fullRetryAfterUntil) {
    return false;
  }
  if (!entry.fallbackEvent) {
    return true;
  }
  return nowMs - lastFullAttempt >= FULL_HISTORY_REFRESH_TTL_MS;
}

function parseRetryAfterMs(headerValue, nowMs) {
  if (!headerValue) return 10 * 60 * 1000;
  const trimmed = String(headerValue).trim();
  const seconds = Number(trimmed);
  if (!Number.isNaN(seconds) && seconds >= 0) {
    return Math.max(30 * 1000, Math.min(seconds * 1000, 2 * 60 * 60 * 1000));
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    const delta = dateMs - nowMs;
    return Math.max(30 * 1000, Math.min(delta, 2 * 60 * 60 * 1000));
  }
  return 10 * 60 * 1000;
}

function generateUuidV4() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function buildRequestHeaders(actorId, etag) {
  const headers = {
    Accept: "application/json",
    "Accept-Encoding": "gzip",
    "User-Agent": `ai-reset-radar/${APP_VERSION} aihot-actor/${actorId}`,
  };
  if (etag) {
    headers["If-None-Match"] = etag;
  }
  return headers;
}

function parseWidgetParams(rawParam) {
  const text = String(rawParam || "").toLowerCase();
  const tokens = text
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    theme: tokens.includes("dark") ? "dark" : "light",
    useAltCodexIcon:
      tokens.includes("codex-icon") || tokens.includes("codex-color"),
  };
}

function trimPayloadForCache(payload) {
  if (!payload || typeof payload !== "object") return null;
  const events = Array.isArray(payload.events) ? payload.events.slice(0, 5) : [];
  return {
    schemaVersion: payload.schemaVersion || 1,
    timezone: payload.timezone || "Asia/Shanghai",
    today: payload.today || null,
    checkedAt: payload.checkedAt || null,
    historyFrom: payload.historyFrom || null,
    count: payload.count || events.length,
    events: events.map((ev) => ({
      id: ev.id,
      type: ev.type,
      displayLabel: ev.displayLabel || ev.label,
      presentation: ev.presentation || null,
      estimate: ev.estimate || null,
      status: ev.status,
      title: ev.title,
      scope: ev.scope,
      createdAt: ev.createdAt,
      updatedAt: ev.updatedAt,
      confirmedAt: ev.confirmedAt,
      occurredOn: ev.occurredOn,
      schedule: ev.schedule || null,
      url: ev.url,
      posts: Array.isArray(ev.posts)
        ? ev.posts.slice(0, 2).map((p) => ({
            id: p.id,
            author: p.author,
            publishedAt: p.publishedAt,
            stage: p.stage,
            text: p.text,
            url: p.url,
          }))
        : [],
    })),
  };
}

// Scriptable iOS runtime layer (cache, AIHOT HTTP client, Liquid Glass widget UI, in-app detail view).
// Bundled together with core.js and embedded Base64 icons by widget/build.mjs.

const CACHE_FILENAME = "ai-reset-radar-cache-v1.json";
const REFRESH_MINUTES = 15;

function getHeader(headers, targetName) {
  if (!headers || typeof headers !== "object") return null;
  const lower = targetName.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === lower) {
      return headers[key];
    }
  }
  return null;
}

function loadCacheStore() {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.cacheDirectory(), CACHE_FILENAME);
  try {
    if (fm.fileExists(path)) {
      const parsed = JSON.parse(fm.readString(path));
      if (parsed && typeof parsed === "object") {
        if (!parsed.actorId) parsed.actorId = generateUuidV4();
        if (!parsed.products) parsed.products = {};
        return { fm, path, data: parsed };
      }
    }
  } catch (_) {}
  return {
    fm,
    path,
    data: {
      version: 1,
      actorId: generateUuidV4(),
      products: {},
    },
  };
}

function saveCacheStore(store) {
  try {
    store.fm.writeString(store.path, JSON.stringify(store.data));
  } catch (_) {}
}

async function fetchJsonWithEtag(url, actorId, etag, timeoutSeconds) {
  const req = new Request(url);
  req.method = "GET";
  req.timeoutInterval = timeoutSeconds || 12;
  req.headers = buildRequestHeaders(actorId, etag);

  try {
    const raw = await req.loadString();
    const res = req.response || {};
    const status = Number(res.statusCode || 0);
    const nextEtag = getHeader(res.headers, "etag") || etag || null;
    const retryAfter = getHeader(res.headers, "retry-after");

    if (status === 304) {
      return { ok: true, notModified: true, status, etag: nextEtag, payload: null };
    }
    if (status >= 200 && status < 300) {
      const payload = raw ? JSON.parse(raw) : null;
      return { ok: true, notModified: false, status, etag: nextEtag, payload };
    }
    return {
      ok: false,
      notModified: false,
      status,
      etag,
      retryAfter,
      error: `HTTP ${status || "ERR"}`,
    };
  } catch (err) {
    return {
      ok: false,
      notModified: false,
      status: 0,
      etag,
      error: String((err && err.message) || err || "network_error"),
    };
  }
}

async function syncProduct(product, store, nowMs, forceRefresh) {
  const entry = store.data.products[product.id] || {};
  store.data.products[product.id] = entry;

  let stale = false;
  let error = null;

  const canPollRecent =
    forceRefresh || !entry.recentRetryAfterUntil || nowMs >= entry.recentRetryAfterUntil;

  if (canPollRecent) {
    const recentUrl = AIHOT_ORIGIN + product.recentPath;
    const res = await fetchJsonWithEtag(
      recentUrl,
      store.data.actorId,
      forceRefresh ? null : entry.recentEtag,
      12
    );

    if (res.ok) {
      entry.lastCheckedAt = new Date(nowMs).toISOString();
      entry.recentEtag = res.etag;
      entry.recentRetryAfterUntil = 0;
      if (!res.notModified && res.payload) {
        entry.recentPayload = trimPayloadForCache(res.payload);
        if (
          entry.recentPayload &&
          Array.isArray(entry.recentPayload.events) &&
          entry.recentPayload.events.length > 0
        ) {
          entry.fallbackEvent = entry.recentPayload.events[0];
        }
      }
    } else {
      stale = true;
      error = res.error;
      if (res.status === 429 || res.status === 503 || res.status === 566 || res.status === 567) {
        entry.recentRetryAfterUntil = nowMs + parseRetryAfterMs(res.retryAfter, nowMs);
      }
    }
  } else {
    stale = true;
  }

  // Fallback to full history endpoint only when /recent confirmed empty and cooldown allows
  const recentPayload = entry.recentPayload || null;
  const recentEvents =
    recentPayload && Array.isArray(recentPayload.events) ? recentPayload.events : [];
  const hasEmptyRecent = recentPayload !== null && recentEvents.length === 0;
  const cooldownElapsed =
    nowMs - (entry.lastFullFetchedAt || 0) >= FULL_HISTORY_MIN_COOLDOWN_MS;
  const shouldTryFull =
    (hasEmptyRecent && shouldFetchFullHistory(recentPayload, entry, nowMs)) ||
    (forceRefresh && hasEmptyRecent && (!entry.fallbackEvent || cooldownElapsed));

  if (shouldTryFull) {
    const fullUrl = AIHOT_ORIGIN + product.fullPath;
    const fullEtagToSend = forceRefresh || !entry.fallbackEvent ? null : entry.fullEtag;
    const fullRes = await fetchJsonWithEtag(
      fullUrl,
      store.data.actorId,
      fullEtagToSend,
      20
    );

    if (fullRes.ok) {
      entry.lastFullFetchedAt = nowMs;
      entry.fullEtag = fullRes.etag;
      entry.fullRetryAfterUntil = 0;
      if (!fullRes.notModified && fullRes.payload) {
        const rawEvents = Array.isArray(fullRes.payload.events)
          ? [...fullRes.payload.events].sort((a, b) => getEventSortTime(b) - getEventSortTime(a))
          : [];
        const trimmed = trimPayloadForCache({ ...fullRes.payload, events: rawEvents });
        if (trimmed && trimmed.events && trimmed.events.length > 0) {
          entry.fallbackEvent = trimmed.events[0];
        }
      }
    } else {
      stale = true;
      error = error || fullRes.error;
      if (
        fullRes.status === 429 ||
        fullRes.status === 503 ||
        fullRes.status === 566 ||
        fullRes.status === 567
      ) {
        entry.fullRetryAfterUntil = nowMs + parseRetryAfterMs(fullRes.retryAfter, nowMs);
      }
    }
  } else if (
    hasEmptyRecent &&
    !entry.fallbackEvent &&
    entry.fullRetryAfterUntil &&
    nowMs < entry.fullRetryAfterUntil
  ) {
    stale = true;
    error = error || "历史接口限流冷却中";
  }

  return evaluateProductState(product, entry.recentPayload, entry.fallbackEvent, nowMs, {
    lastCheckedAt: entry.lastCheckedAt,
    stale,
    error,
  });
}

async function loadAllProducts(forceRefresh) {
  const store = loadCacheStore();
  const nowMs = Date.now();
  const items = await Promise.all(
    PRODUCTS.map((p) => syncProduct(p, store, nowMs, Boolean(forceRefresh)))
  );
  saveCacheStore(store);
  return { items, nowMs };
}

function getThemePalette(theme) {
  if (theme === "dark") {
    return {
      gradientColors: [new Color("#1C212B"), new Color("#151922"), new Color("#0F131B")],
      gradientLocations: [0, 0.55, 1],
      titleColor: new Color("#F8FAFC"),
      timePrimaryColor: new Color("#E2E8F0"),
      timeIdleColor: new Color("#94A3B8"),
      dividerHex: "#FFFFFF",
      dividerMaxAlpha: 0.14,
      dotPending: "#FBBF24",
      dotActive: "#34D399",
      dotIdle: "#475569",
      statusPending: new Color("#FCD34D"),
      statusActive: new Color("#6EE7B7"),
      statusIdle: new Color("#94A3B8"),
      footerColor: new Color("#64748B"),
    };
  }

  // Default: Minimal Light + Apple iOS 26-27 Liquid Glass aesthetic
  return {
    gradientColors: [new Color("#FDFEFF"), new Color("#F5F8FC"), new Color("#EBF0F7")],
    gradientLocations: [0, 0.52, 1],
    titleColor: new Color("#0F172A"),
    timePrimaryColor: new Color("#1E293B"),
    timeIdleColor: new Color("#475569"),
    dividerHex: "#64748B",
    dividerMaxAlpha: 0.17,
    dotPending: "#F59E0B",
    dotActive: "#10B981",
    dotIdle: "#CBD5E1",
    statusPending: new Color("#B45309"),
    statusActive: new Color("#047857"),
    statusIdle: new Color("#64748B"),
    footerColor: new Color("#94A3B8"),
  };
}

function decodeEmbeddedIcon(iconKey) {
  const b64 = EMBEDDED_ICONS[iconKey] || EMBEDDED_ICONS.openai;
  return Image.fromData(Data.fromBase64String(b64));
}

function drawStatusDotImage(state, palette) {
  const size = 14;
  const ctx = new DrawContext();
  ctx.size = new Size(size, size);
  ctx.opaque = false;
  ctx.respectScreenScale = true;

  if (state === "pending") {
    ctx.setFillColor(new Color(palette.dotPending, 0.22));
    ctx.fillEllipse(new Rect(1, 1, 12, 12));
    ctx.setFillColor(new Color(palette.dotPending, 1));
    ctx.fillEllipse(new Rect(3.5, 3.5, 7, 7));
  } else if (state === "active_24h") {
    ctx.setFillColor(new Color(palette.dotActive, 0.2));
    ctx.fillEllipse(new Rect(1, 1, 12, 12));
    ctx.setFillColor(new Color(palette.dotActive, 1));
    ctx.fillEllipse(new Rect(3.5, 3.5, 7, 7));
  } else {
    ctx.setFillColor(new Color(palette.dotIdle, 0.95));
    ctx.fillEllipse(new Rect(4, 4, 6, 6));
  }

  return ctx.getImage();
}

function drawVerticalDividerImage(palette) {
  const width = 1;
  const height = 104;
  const ctx = new DrawContext();
  ctx.size = new Size(width, height);
  ctx.opaque = false;
  ctx.respectScreenScale = true;

  // Soft tapered glass divider (fades smoothly at top and bottom ends)
  const segments = 26;
  const segH = height / segments;
  for (let i = 0; i < segments; i++) {
    const t = (i + 0.5) / segments;
    const envelope = Math.sin(t * Math.PI); // 0 at ends -> 1 at center
    const alpha = palette.dividerMaxAlpha * Math.pow(envelope, 0.75);
    ctx.setFillColor(new Color(palette.dividerHex, alpha));
    ctx.fillRect(new Rect(0, i * segH, width, segH + 0.5));
  }
  return ctx.getImage();
}

function getMediumColumnWidth() {
  try {
    const screenW = Device.screenSize().width;
    if (screenW >= 428) return 110; // Plus / Pro Max (364pt medium widget)
    if (screenW >= 390) return 102; // Standard 6.1" / 6.3" (338pt medium widget)
  } catch (_) {}
  return 98; // Compact / mini / SE (329pt medium widget)
}

function buildMediumWidget(items, options, nowMs) {
  const palette = getThemePalette(options.theme);
  const widget = new ListWidget();
  widget.setPadding(12, 8, 12, 8);

  const grad = new LinearGradient();
  grad.colors = palette.gradientColors;
  grad.locations = palette.gradientLocations;
  grad.startPoint = new Point(0, 0);
  grad.endPoint = new Point(1, 1);
  widget.backgroundGradient = grad;

  // Schedule next iOS refresh (~15 min, respecting AIHOT 10-min collection cadence)
  widget.refreshAfterDate = new Date(nowMs + REFRESH_MINUTES * 60 * 1000);

  const mainRow = widget.addStack();
  mainRow.layoutHorizontally();
  mainRow.centerAlignContent();
  mainRow.addSpacer();

  const colWidth = getMediumColumnWidth();
  const dividerImg = drawVerticalDividerImage(palette);

  items.forEach((item, index) => {
    if (index > 0) {
      const divWrap = mainRow.addStack();
      divWrap.layoutVertically();
      divWrap.centerAlignContent();
      divWrap.setPadding(0, 2, 0, 2);
      const divEl = divWrap.addImage(dividerImg);
      divEl.imageSize = new Size(1, 104);
      divEl.resizable = false;
    }

    const col = mainRow.addStack();
    col.layoutVertically();
    col.centerAlignContent();
    col.setPadding(2, 3, 2, 3);
    col.size = new Size(colWidth, 126); // Exact 1/3 equal width across all iPhone sizes

    // Header row: mathematically centered 28x28 desktop icon + top-right status dot only
    const headRow = col.addStack();
    headRow.layoutHorizontally();
    headRow.topAlignContent();

    // Left balance box matches right dot box (14pt) so icon stays centered
    const leftBal = headRow.addStack();
    leftBal.size = new Size(14, 14);

    headRow.addSpacer();

    const iconWrap = headRow.addStack();
    iconWrap.setPadding(4, 0, 0, 0);
    const chosenIconKey =
      item.id === "codex" && options.useAltCodexIcon ? item.altIconKey : item.iconKey;
    const iconEl = iconWrap.addImage(decodeEmbeddedIcon(chosenIconKey));
    iconEl.imageSize = new Size(28, 28);
    iconEl.resizable = true;
    iconEl.applyFittingContentMode();
    if (chosenIconKey === "openai" && options.theme === "dark") {
      iconEl.tintColor = palette.titleColor;
    }

    headRow.addSpacer();

    const dotWrap = headRow.addStack();
    dotWrap.size = new Size(14, 14);
    dotWrap.topAlignContent();
    const dotEl = dotWrap.addImage(drawStatusDotImage(item.state, palette));
    dotEl.imageSize = new Size(14, 14);
    dotEl.resizable = false;

    // Product name snug right below the icon
    col.addSpacer(4);
    const nameRow = col.addStack();
    nameRow.layoutHorizontally();
    nameRow.addSpacer();
    const nameEl = nameRow.addText(item.name);
    nameEl.font = Font.semiboldSystemFont(12.5);
    nameEl.textColor = palette.titleColor;
    nameEl.lineLimit = 1;
    nameEl.minimumScaleFactor = 0.78;
    nameRow.addSpacer();

    col.addSpacer();

    // Bottom status text (no large colored card background)
    const statusRow = col.addStack();
    statusRow.layoutHorizontally();
    statusRow.addSpacer();
    const statusEl = statusRow.addText(item.statusText);
    statusEl.font = Font.mediumSystemFont(10.5);
    statusEl.lineLimit = 1;
    statusEl.minimumScaleFactor = 0.8;
    if (item.state === "pending") {
      statusEl.textColor = palette.statusPending;
    } else if (item.state === "active_24h") {
      statusEl.textColor = palette.statusActive;
    } else {
      statusEl.textColor = palette.statusIdle;
    }
    statusRow.addSpacer();

    col.addSpacer(2);

    // Bottom time text
    const timeRow = col.addStack();
    timeRow.layoutHorizontally();
    timeRow.addSpacer();
    const timeEl = timeRow.addText(item.timeText);
    timeEl.font = Font.semiboldSystemFont(11);
    timeEl.textColor =
      item.state === "idle" || item.state === "unknown"
        ? palette.timeIdleColor
        : palette.timePrimaryColor;
    timeEl.lineLimit = 1;
    timeEl.minimumScaleFactor = 0.72;
    timeRow.addSpacer();

    col.addSpacer(4);
  });

  mainRow.addSpacer();

  return widget;
}

async function presentDetailTable(items, options, nowMs) {
  const table = new UITable();
  table.showSeparators = true;

  const header = new UITableRow();
  header.isHeader = true;
  header.height = 54;
  const hCell = header.addText(
    "AI 额度重置监控",
    `已同步 · ${formatTimeHM(nowMs)} · 数据来源 AIHOT`
  );
  hCell.titleFont = Font.boldSystemFont(18);
  hCell.subtitleFont = Font.systemFont(12);
  hCell.subtitleColor = Color.gray();
  table.addRow(header);

  for (const item of items) {
    const row = new UITableRow();
    row.height = 84;
    row.dismissOnSelect = false;

    const chosenIconKey =
      item.id === "codex" && options.useAltCodexIcon ? item.altIconKey : item.iconKey;
    const iconCell = row.addImage(decodeEmbeddedIcon(chosenIconKey));
    iconCell.widthWeight = 16;

    const dotPrefix =
      item.state === "pending" ? "🟠 " : item.state === "active_24h" ? "🟢 " : "⚪ ";
    const ev = item.event;
    const audience =
      ev && ev.presentation && ev.presentation.audienceZh
        ? ` · ${ev.presentation.audienceZh}`
        : "";
    const titleLine = `${item.name}  ${dotPrefix}${item.statusText} (${item.timeText})`;
    const subLine = `${item.detailSummary}${audience}`;

    const textCell = row.addText(titleLine, subLine);
    textCell.widthWeight = 84;
    textCell.titleFont = Font.semiboldSystemFont(14);
    textCell.subtitleFont = Font.systemFont(12);
    textCell.subtitleColor = Color.gray();

    row.onSelect = async () => {
      const alert = new Alert();
      alert.title = `${item.name} · ${item.statusText}`;
      const lines = [item.timeText];
      if (item.detailSummary) lines.push("", item.detailSummary);
      if (ev && ev.estimate && ev.estimate.label) {
        lines.push("", `预计窗口：${ev.estimate.label}`);
      }
      if (ev && ev.posts && ev.posts[0] && ev.posts[0].author) {
        lines.push(`来源账号：@${ev.posts[0].author}`);
      }
      alert.message = lines.join("\n");
      alert.addAction("打开 AIHOT 重置监控页");
      if (item.sourceUrl && item.sourceUrl !== item.pageUrl) {
        alert.addAction("查看官方 X 原帖");
      }
      alert.addCancelAction("关闭");
      const idx = await alert.presentSheet();
      if (idx === 0) {
        Safari.open(item.pageUrl);
      } else if (idx === 1 && item.sourceUrl && item.sourceUrl !== item.pageUrl) {
        Safari.open(item.sourceUrl);
      }
    };

    table.addRow(row);
  }

  const previewRow = new UITableRow();
  previewRow.height = 50;
  previewRow.dismissOnSelect = false;
  const pCell = previewRow.addText("预览桌面横条小组件 (Medium)");
  pCell.titleFont = Font.semiboldSystemFont(14);
  pCell.titleColor = new Color("#007AFF");
  previewRow.onSelect = async () => {
    const w = buildMediumWidget(items, options, nowMs);
    await w.presentMedium();
  };
  table.addRow(previewRow);

  const refreshRow = new UITableRow();
  refreshRow.height = 50;
  refreshRow.dismissOnSelect = true;
  const rCell = refreshRow.addText("立即刷新数据");
  rCell.titleFont = Font.systemFont(14);
  rCell.titleColor = new Color("#007AFF");
  refreshRow.onSelect = async () => {
    const fresh = await loadAllProducts(true);
    await presentDetailTable(fresh.items, options, fresh.nowMs);
  };
  table.addRow(refreshRow);

  const attrRow = new UITableRow();
  attrRow.height = 44;
  attrRow.dismissOnSelect = false;
  const aCell = attrRow.addText("数据来源：AIHOT (aihot.news)", "个人非商业免费开源组件 · 点击访问 AIHOT");
  aCell.titleFont = Font.systemFont(12);
  aCell.titleColor = Color.gray();
  aCell.subtitleFont = Font.systemFont(11);
  aCell.subtitleColor = Color.gray();
  attrRow.onSelect = () => Safari.open("https://aihot.news/codex-reset");
  table.addRow(attrRow);

  await table.present(false);
}

async function main() {
  const options = parseWidgetParams(args.widgetParameter);
  const { items, nowMs } = await loadAllProducts(false);

  if (config.runsInWidget) {
    const widget = buildMediumWidget(items, options, nowMs);
    Script.setWidget(widget);
    Script.complete();
    return;
  }

  await presentDetailTable(items, options, nowMs);
  Script.complete();
}

await main();

