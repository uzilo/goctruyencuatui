// Editorial Nocturne: centralized content model for the reading experience.
// Warm paper, ink navy, editorial coral, and hand-curated metadata guide every page.

export type BookStatus = "ongoing" | "completed" | "upcoming";

export type Book = {
  id: string;
  title: string;
  localTitle?: string;
  author: string;
  status: BookStatus;
  statusLabel: string;
  genre: string;
  tags: string[];
  description: string;
  chapterCount: number;
  updatedLabel: string;
  cover: string;
  coverAlt: string;
  accent: string;
  accentSoft: string;
  featured?: boolean;
  readingTime?: string;
};

export type ReaderHistoryItem = {
  bookId: string;
  chapterNumber: number;
  progress: number;
  savedAt: number;
};

const unsplash = {
  ink: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=82",
  paper: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=82",
  desk: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=82",
  winter: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=82",
  lamp: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=82",
  paperStack: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=82",
};

export const books: Book[] = [
  {
    id: "boyfriend-material",
    title: "Boyfriend Material",
    localTitle: "Bạn Trai Trên Giấy",
    author: "Alexis Hall",
    status: "ongoing",
    statusLabel: "Đang ra",
    genre: "Rom-com / Fake dating",
    tags: ["Hài hước", "Oan gia", "Fake dating"],
    description: "Luc cần một người bạn trai giả để cứu hình tượng. Oliver là lựa chọn hoàn hảo đến mức đáng ngờ.",
    chapterCount: 26,
    updatedLabel: "Cập nhật 2 ngày trước",
    cover: unsplash.paper,
    coverAlt: "Bìa minh họa Boyfriend Material",
    accent: "#D66A50",
    accentSoft: "#F3D4C9",
    featured: true,
    readingTime: "12 phút đọc",
  },
  {
    id: "the-wolf-at-the-door",
    title: "The Wolf at the Door",
    localTitle: "Sói Nơi Ngưỡng Cửa",
    author: "Charlie Adhara",
    status: "ongoing",
    statusLabel: "Đang ra",
    genre: "Mystery / Paranormal",
    tags: ["Trinh thám", "Người sói", "Oan gia"],
    description: "Cooper ghét người sói. Oliver Park lại là một con sói quyến rũ chết người. Một vụ án buộc họ đứng cùng phía.",
    chapterCount: 15,
    updatedLabel: "Cập nhật 4 ngày trước",
    cover: unsplash.desk,
    coverAlt: "Bìa minh họa The Wolf at the Door",
    accent: "#52707A",
    accentSoft: "#D9E5E3",
    featured: true,
    readingTime: "18 phút đọc",
  },
  {
    id: "the-foxhole-court",
    title: "The Foxhole Court",
    localTitle: "Sân Vận Động Hang Cáo",
    author: "Nora Sakavic",
    status: "ongoing",
    statusLabel: "Đang ra",
    genre: "Sport / Psychological",
    tags: ["Exy", "Tâm lý", "Action"],
    description: "Exy không phải trò chơi. Đó là chiến trường của những kẻ chạy trốn, những người ở lại và một thủ môn không ai hiểu nổi.",
    chapterCount: 7,
    updatedLabel: "Cập nhật 1 tuần trước",
    cover: unsplash.winter,
    coverAlt: "Bìa minh họa The Foxhole Court",
    accent: "#B26B45",
    accentSoft: "#ECD7C4",
    featured: true,
    readingTime: "22 phút đọc",
  },
  {
    id: "the-long-game",
    title: "The Long Game",
    localTitle: "Ván Đấu Dài Hơi",
    author: "Rachel Reid",
    status: "ongoing",
    statusLabel: "Đang ra",
    genre: "Sports romance",
    tags: ["Hockey", "Rivals to lovers"],
    description: "Mười năm đối đầu trên sân băng, một bí mật kéo dài ngoài ánh đèn và thứ tình cảm không chịu đứng yên.",
    chapterCount: 39,
    updatedLabel: "Cập nhật 1 tuần trước",
    cover: unsplash.winter,
    coverAlt: "Bìa phong cảnh mùa đông cho The Long Game",
    accent: "#6A8494",
    accentSoft: "#DDE8EC",
    readingTime: "16 phút đọc",
  },
  {
    id: "look-closer",
    title: "Look Closer",
    localTitle: "Nhìn Gần Hơn",
    author: "David Ellis",
    status: "ongoing",
    statusLabel: "Đang ra",
    genre: "Thriller / Mystery",
    tags: ["Bí ẩn", "Luật pháp", "Tâm lý"],
    description: "Một luật sư, một cái chết và một thị trấn nhỏ nơi không ai vô tội nếu nhìn đủ gần.",
    chapterCount: 36,
    updatedLabel: "Cập nhật 2 tuần trước",
    cover: unsplash.desk,
    coverAlt: "Bìa bàn viết cho Look Closer",
    accent: "#6D5A75",
    accentSoft: "#E8DFEA",
    readingTime: "20 phút đọc",
  },
  {
    id: "red-white-and-royal-blue",
    title: "Red, White & Royal Blue",
    localTitle: "Đỏ, Trắng & Hoàng Gia",
    author: "Casey McQuiston",
    status: "completed",
    statusLabel: "Hoàn thành",
    genre: "Rom-com / Royal",
    tags: ["Hoàng gia", "Enemies to lovers", "Chính trị"],
    description: "Từ những bức ảnh bắt buộc phải đẹp đến một câu chuyện tình không thể tiếp tục giả vờ.",
    chapterCount: 15,
    updatedLabel: "Đã hoàn thành",
    cover: unsplash.paper,
    coverAlt: "Bìa giấy cho Red, White and Royal Blue",
    accent: "#BA5C50",
    accentSoft: "#F1D9D4",
    readingTime: "14 phút đọc",
  },
  {
    id: "seducing-my-homophobic-friends",
    title: "Seducing My Homophobic Friends",
    localTitle: "Chiến Dịch Quyến Rũ",
    author: "Tuyển tập độc lập",
    status: "completed",
    statusLabel: "Hoàn thành",
    genre: "Contemporary / 18+",
    tags: ["Boys Love", "Bi-awakening", "Slang"],
    description: "Một quyết định bốc đồng, một hội bạn cũ và chiến dịch cuối cùng trước khi mọi người phải nói thật lòng.",
    chapterCount: 28,
    updatedLabel: "Đã hoàn thành",
    cover: unsplash.ink,
    coverAlt: "Bìa mực xanh cho Seducing My Homophobic Friends",
    accent: "#C67A4D",
    accentSoft: "#F1DDC9",
    readingTime: "11 phút đọc",
  },
  {
    id: "my-best-friends-brother",
    title: "My Best Friend's Brother Is Hung Like A Horse",
    localTitle: "Anh Trai Bạn Thân",
    author: "Tuyển tập độc lập",
    status: "completed",
    statusLabel: "Hoàn thành",
    genre: "Contemporary / 18+",
    tags: ["Tình cảm", "Mùa hè", "18+"],
    description: "Một mùa hè quá nóng, một người anh trai quá nổi bật và những điều không ai định nói thành lời.",
    chapterCount: 3,
    updatedLabel: "Đã hoàn thành",
    cover: unsplash.lamp,
    coverAlt: "Bìa ánh đèn mùa hè",
    accent: "#CB7A3D",
    accentSoft: "#F3DFC8",
    readingTime: "9 phút đọc",
  },
  {
    id: "in-memoriam",
    title: "In Memoriam",
    localTitle: "Khúc Tưởng Niệm",
    author: "Alice Winn",
    status: "upcoming",
    statusLabel: "Sắp tới",
    genre: "Historical / War",
    tags: ["Lịch sử", "Chiến tranh", "Bi kịch"],
    description: "Một chuyện tình bi tráng đi từ trường nội trú yên bình đến địa ngục chiến hào.",
    chapterCount: 0,
    updatedLabel: "Đang chuẩn bị",
    cover: unsplash.paperStack,
    coverAlt: "Bìa giấy cho In Memoriam",
    accent: "#7C6D5B",
    accentSoft: "#E9E1D6",
  },
  {
    id: "swimming-in-the-dark",
    title: "Swimming in the Dark",
    localTitle: "Dòng Chảy Ngược Chiều",
    author: "Tomasz Jedrowski",
    status: "upcoming",
    statusLabel: "Sắp tới",
    genre: "Historical / Political",
    tags: ["Đông Âu", "Chính trị", "Day dứt"],
    description: "Hai người trẻ tìm thấy nhau giữa một dòng chảy lịch sử không hề dịu dàng.",
    chapterCount: 0,
    updatedLabel: "Đang chuẩn bị",
    cover: unsplash.ink,
    coverAlt: "Bìa xanh mực cho Swimming in the Dark",
    accent: "#476474",
    accentSoft: "#D9E3E8",
  },
  {
    id: "to-catch-a-firefly",
    title: "To Catch a Firefly",
    localTitle: "Bắt Lấy Đom Đóm",
    author: "Emmy Sanders",
    status: "upcoming",
    statusLabel: "Sắp tới",
    genre: "Friends to lovers",
    tags: ["Yêu thầm", "Bạn thân", "Kiên nhẫn"],
    description: "Mười hai năm yêu thầm, một người là gió và người kia là nơi giữ lửa.",
    chapterCount: 0,
    updatedLabel: "Đang chuẩn bị",
    cover: unsplash.lamp,
    coverAlt: "Bìa ánh đèn cho To Catch a Firefly",
    accent: "#C49544",
    accentSoft: "#F0E3BD",
  },
  {
    id: "cut-and-run",
    title: "Cut & Run",
    localTitle: "Đặc Vụ Oan Gia",
    author: "Abigail Roux",
    status: "upcoming",
    statusLabel: "Sắp tới",
    genre: "Action / Crime",
    tags: ["Hành động", "Trinh thám", "Oan gia"],
    description: "Hai đặc vụ có thể cãi nhau cả ngày nhưng vẫn phải phối hợp để hạ kẻ giết người hàng loạt.",
    chapterCount: 0,
    updatedLabel: "Đang chuẩn bị",
    cover: unsplash.desk,
    coverAlt: "Bìa bàn làm việc cho Cut and Run",
    accent: "#35527A",
    accentSoft: "#DCE4F0",
  },
];

export const getBook = (bookId: string) => books.find((book) => book.id === bookId);

export const getChapterTitle = (book: Book, chapterNumber: number) => {
  const titles = ["Một trang mới", "Dấu mực cũ", "Điều chưa nói", "Sau giờ đóng cửa", "Khoảng lặng", "Mở khóa"]; 
  return titles[(chapterNumber - 1) % titles.length] ?? `Chương ${chapterNumber}`;
};

export const readerParagraphs = [
  {
    vi: "Có những ngày bắt đầu bằng một câu hỏi rất nhỏ, rồi kết thúc bằng việc ta không còn nhận ra mình của buổi sáng.",
    en: "Some days begin with a very small question, and end with us no longer recognizing the person we were that morning.",
  },
  {
    vi: "Người kia nhìn qua khung cửa sổ như thể bên ngoài vẫn còn một lối đi. Tôi không nói gì. Có lẽ cả hai đều biết lối đi ấy chỉ mở khi chúng tôi cùng bước.",
    en: "The other person looked through the window as if there were still a way out. I said nothing. Perhaps we both knew it would open only if we walked through together.",
  },
  {
    vi: "Một tiếng cười khẽ rơi xuống giữa căn phòng, nhẹ đến mức gần như không có thật. Nhưng nó ở lại lâu hơn tất cả những lời giải thích.",
    en: "A small laugh fell into the room, so light it was almost unreal. Still, it stayed longer than every explanation.",
  },
  {
    vi: "Tôi gấp góc trang sách lại, không phải để đánh dấu nơi mình dừng, mà để nhớ rằng mình sẽ quay lại.",
    en: "I folded the corner of the page, not to mark where I had stopped, but to remember that I would return.",
  },
];
