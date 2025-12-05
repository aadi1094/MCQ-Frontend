export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppStackParamList = {
  Dashboard: undefined;
  Chapters: { subject: string };
  ChapterDetail: { subject: string; chapter: string };
  Questions: {
    subject: string;
    chapter: string;
    mode: 'all' | 'year';
    year?: string;
  };
  Stats: undefined;
};
