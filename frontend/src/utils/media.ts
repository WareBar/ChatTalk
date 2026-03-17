export const getTypeFromUrl = (url) => {
  const cleanUrl = url.split("?")[0].toLowerCase();

  if (cleanUrl.match(/\.(jpeg|jpg|png|webp|gif)$/)) return "image";
  if (cleanUrl.match(/\.(mp4|webm|ogg)$/)) return "video";

  return "text";
};



export const getMessageType = (text) => {
  const urlPattern = /(https?:\/\/[^\s]+)/g;

  if (!urlPattern.test(text)) {
    return { type: "text", content: text };
  }

  const lower = text.toLowerCase();

  if (lower.match(/\.(jpeg|jpg|png|webp|gif)$/)) {
    return { type: "image", content: text };
  }

  if (lower.match(/\.(mp4|webm|ogg)$/)) {
    return { type: "video", content: text };
  }

  // fallback to text
  return { type: "text", content: text };
};

export const parseMessage = (input) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;

  const urls = input.match(urlRegex) || [];

  // Remove URLs from text
  const textOnly = input.replace(urlRegex, "").trim();

  return {
    text: textOnly,
    urls,
  };
};