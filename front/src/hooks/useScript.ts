// src/hooks/useScript.ts
import { useState, useEffect, useRef } from 'react';
import * as ScriptAPI from '../api/scriptApi';

// 새 API 스펙에 맞춘 간단한 스크립트 아이템 타입
type ScriptItem = {
  artistUuid: string;
  content: string | null;
};

export const useScript = (eventId?: number, _artistsIgnored?: string) => {
  const [scripts, setScripts] = useState<ScriptItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const scriptsEndRef = useRef<HTMLDivElement>(null);

  const loadScripts = async () => {
    if (!eventId) return;

    try {
      setLoading(true);
      setError(null);
      const data = await ScriptAPI.scriptApi.getEventScripts(eventId);
      const list: ScriptItem[] = data.result?.scripts || [];
      setScripts(list);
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
    if (eventId) {
      loadScripts();
    }
  }, [eventId]);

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
