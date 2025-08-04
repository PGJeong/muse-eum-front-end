// src/hooks/useScript.ts
import { useState, useEffect, useRef } from 'react';
import * as ScriptAPI from '../api/scriptApi'; // 👈 이렇게 변경

type ScriptItem = ScriptAPI.ScriptItem; // 👈 타입 별칭 생성

export const useScript = (eventId?: number, artists?: string) => {
  const [scripts, setScripts] = useState<ScriptItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const scriptsEndRef = useRef<HTMLDivElement>(null);

  const loadScripts = async () => {
    if (!eventId || !artists) return;

    try {
      setLoading(true);
      setError(null);
      const data = await ScriptAPI.scriptApi.fetchEventScripts(
        eventId,
        artists,
      ); // 👈 이렇게 호출
      setScripts(data);
      setCurrentIndex(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : '스크립트 로딩 실패');
    } finally {
      setLoading(false);
    }
  };

  const nextScript = () => {
    if (currentIndex < scripts.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevScript = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // 스크롤 자동 이동
  const scrollToBottom = () => {
    scriptsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (eventId && artists) {
      loadScripts();
    }
  }, [eventId, artists]);

  useEffect(() => {
    scrollToBottom();
  }, [scripts]);

  return {
    scripts,
    loading,
    error,
    currentIndex,
    scriptsEndRef,
    nextScript,
    prevScript,
    refetch: loadScripts,
    setCurrentIndex,
  };
};
