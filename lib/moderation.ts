export interface ModerationResult {
    ok: boolean;
    cleaned: string;
    reason?: string;
  }
  
  const MIN_LENGTH = 2;
  const MAX_LENGTH = 1000;
  
  // Các cụm từ nhạy cảm / công kích / quảng cáo rác (dạng không dấu, chữ thường)
  const BANNED_PHRASES = [
    "du ma",
    "du me",
    "dit me",
    "dit ma",
    "dit con",
    "con cac",
    "cai lon",
    "lon me",
    "mat day",
    "oc cho",
    "cho de",
    "do ngu",
    "thang ngu",
    "con di",
    "cave",
    "ca do bong da",
    "nha cai uy tin",
    "tai xiu online",
    "vay tien nhanh",
    "tuyen ctv luong cao",
    "kich duc",
    "khiêu dâm",
    "khieu dam",
    "fuck",
    "motherfucker",
    "bitch",
    "asshole",
    "cunt",
  ];
  
  // Từ viết tắt tục tĩu (khớp theo ranh giới từ, tránh chặn nhầm từ tiếng Việt bình thường)
  const BANNED_WORD_PATTERNS = [
    /(^|[^a-z0-9])d[.\-_*]*m([^a-z0-9]|$)/i,
    /(^|[^a-z0-9])d[.\-_*]*c[.\-_*]*m([^a-z0-9]|$)/i,
    /(^|[^a-z0-9])d[.\-_*]*k[.\-_*]*m([^a-z0-9]|$)/i,
    /(^|[^a-z0-9])v[.\-_*]*c[.\-_*]*l([^a-z0-9]|$)/i,
    /(^|[^a-z0-9])v[.\-_*]*k[.\-_*]*l([^a-z0-9]|$)/i,
    /(^|[^a-z0-9])c[.\-_*]*l[.\-_*]*m([^a-z0-9]|$)/i,
    /(^|[^a-z0-9])l[.\-_*]*o[.\-_*]*z([^a-z0-9]|$)/i,
    /(^|[^a-z0-9])n[.\-_*]*g[.\-_*]*u[\s]+l[o0]n([^a-z0-9]|$)/i,
  ];
  
  // Chặn đường link / số điện thoại rao vặt đối với tài khoản USER
  const SPAM_LINK_PATTERN =
    /(https?:\/\/|www\.|[a-z0-9-]+\.(com|vn|net|org|xyz|top|vip|club|info|io|me|bet|win)\b|t\.me\/|zalo\.me\/)/i;
  
  function normalizeVietnamese(text: string): string {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/\s+/g, " ")
      .trim();
  }
  
  export function moderateComment(
    rawInput: string,
    userRole: string
  ): ModerationResult {
    const cleaned = String(rawInput || "")
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  
    if (cleaned.length < MIN_LENGTH) {
      return {
        ok: false,
        cleaned,
        reason: "Bình luận quá ngắn (tối thiểu 2 ký tự).",
      };
    }
  
    if (cleaned.length > MAX_LENGTH) {
      return {
        ok: false,
        cleaned,
        reason: `Bình luận vượt quá giới hạn ${MAX_LENGTH} ký tự.`,
      };
    }
  
    // Chặn spam lặp 1 ký tự liên tiếp quá 7 lần (vd: "aaaaaaaa", "!!!!!!!!")
    if (/(.)\1{7,}/u.test(cleaned)) {
      return {
        ok: false,
        cleaned,
        reason: "Bình luận chứa quá nhiều ký tự lặp lại liên tiếp.",
      };
    }
  
    const isStaff = userRole === "ADMIN" || userRole === "EDITOR";
  
    // Chặn chèn link spam đối với người dùng thường
    if (!isStaff && SPAM_LINK_PATTERN.test(cleaned)) {
      return {
        ok: false,
        cleaned,
        reason: "Không được chèn đường dẫn hoặc liên kết quảng cáo trong bình luận.",
      };
    }
  
    const normalized = normalizeVietnamese(cleaned);
    const spacedPlain = normalized.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ");
  
    for (const phrase of BANNED_PHRASES) {
      const cleanPhrase = normalizeVietnamese(phrase);
      const phraseRegex = new RegExp(
        `(^|[^a-z0-9])${cleanPhrase.replace(/\s+/g, "\\s+")}([^a-z0-9]|$)`,
        "i"
      );
      if (phraseRegex.test(spacedPlain)) {
        return {
          ok: false,
          cleaned,
          reason:
            "Bình luận chứa ngôn từ chưa phù hợp. Bạn vui lòng điều chỉnh lại cho dịu dàng hơn nhé.",
        };
      }
    }
  
    for (const pattern of BANNED_WORD_PATTERNS) {
      if (pattern.test(normalized)) {
        return {
          ok: false,
          cleaned,
          reason:
            "Bình luận chứa ngôn từ chưa phù hợp. Bạn vui lòng điều chỉnh lại cho dịu dàng hơn nhé.",
        };
      }
    }
  
    return { ok: true, cleaned };
  }