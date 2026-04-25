import { createContext, useContext, useState, useCallback } from "react";
import {
  mockBuyingGuide,
  mockArticles,
  mockFinancingArticles,
  mockGuideArticles,
  mockInsightArticles,
  mockNewsArticles,
  mockEvents,
  mockAnnouncements,
} from "../data/mockData";

const ContentContext = createContext();

const ARTICLE_COLLECTIONS = {
  articles: mockArticles,
  financingArticles: mockFinancingArticles,
  guideArticles: mockGuideArticles,
  insightArticles: mockInsightArticles,
  newsArticles: mockNewsArticles,
};

export function ContentProvider({ children }) {
  const [buyingGuide, setBuyingGuide] = useState(mockBuyingGuide.sections);
  const [articles, setArticles] = useState(mockArticles);
  const [financingArticles, setFinancingArticles] = useState(mockFinancingArticles);
  const [guideArticles, setGuideArticles] = useState(mockGuideArticles);
  const [insightArticles, setInsightArticles] = useState(mockInsightArticles);
  const [newsArticles, setNewsArticles] = useState(mockNewsArticles);
  const [events, setEvents] = useState(mockEvents);
  const [announcements, setAnnouncements] = useState(mockAnnouncements);

  const getCollectionSetter = useCallback((collection) => {
    const map = {
      articles: setArticles,
      financingArticles: setFinancingArticles,
      guideArticles: setGuideArticles,
      insightArticles: setInsightArticles,
      newsArticles: setNewsArticles,
    };
    return map[collection];
  }, []);

  const getCollection = useCallback((collection) => {
    const map = { articles, financingArticles, guideArticles, insightArticles, newsArticles };
    return map[collection];
  }, [articles, financingArticles, guideArticles, insightArticles, newsArticles]);

  const today = () => new Date().toISOString().split("T")[0];

  const addArticle = useCallback((collection, article) => {
    const setter = getCollectionSetter(collection);
    if (!setter) return;
    setter((prev) => {
      const maxId = prev.reduce((max, a) => Math.max(max, a.id), 0);
      return [...prev, { ...article, id: maxId + 1, date: today() }];
    });
  }, [getCollectionSetter]);

  const updateArticle = useCallback((collection, id, updates) => {
    const setter = getCollectionSetter(collection);
    if (!setter) return;
    setter((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  }, [getCollectionSetter]);

  const deleteArticle = useCallback((collection, id) => {
    const setter = getCollectionSetter(collection);
    if (!setter) return;
    setter((prev) => prev.filter((a) => a.id !== id));
  }, [getCollectionSetter]);

  const addEvent = useCallback((event) => {
    setEvents((prev) => {
      const maxId = prev.reduce((max, e) => Math.max(max, e.id), 0);
      return [...prev, { ...event, id: maxId + 1, date: event.date || today() }];
    });
  }, []);

  const updateEvent = useCallback((id, updates) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  }, []);

  const deleteEvent = useCallback((id) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const addBuyingGuideSection = useCallback((section) => {
    setBuyingGuide((prev) => {
      const maxId = prev.reduce((max, s) => Math.max(max, s.id), 0);
      return [...prev, { ...section, id: maxId + 1 }];
    });
  }, []);

  const updateBuyingGuideSection = useCallback((id, updates) => {
    setBuyingGuide((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const deleteBuyingGuideSection = useCallback((id) => {
    setBuyingGuide((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addAnnouncement = useCallback((announcement) => {
    setAnnouncements((prev) => {
      const maxId = prev.reduce((max, a) => Math.max(max, a.id), 0);
      return [...prev, { ...announcement, id: maxId + 1, date: announcement.date || today() }];
    });
  }, []);

  const updateAnnouncement = useCallback((id, updates) => {
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  }, []);

  const deleteAnnouncement = useCallback((id) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return (
    <ContentContext.Provider
      value={{
        buyingGuide,
        articles,
        financingArticles,
        guideArticles,
        insightArticles,
        newsArticles,
        events,
        addArticle,
        updateArticle,
        deleteArticle,
        addEvent,
        updateEvent,
        deleteEvent,
        addBuyingGuideSection,
        updateBuyingGuideSection,
        deleteBuyingGuideSection,
        announcements,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export const useContent = () => useContext(ContentContext);
