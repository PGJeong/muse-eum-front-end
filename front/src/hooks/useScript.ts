// src/hooks/useScript.ts
import { useState, useEffect, useRef } from 'react';
import * as ScriptAPI from '../api/scriptApi';

// 새 API 스펙에 맞춘 간단한 스크립트 아이템 타입
type ScriptItem = {
  artistUuid: string;
  content: string;
};

export const useScript = (eventId?: number, currentArtistUuid?: string) => {
  const [scripts, setScripts] = useState<ScriptItem[]>([]);
  const [currentScript, setCurrentScript] = useState<ScriptItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);

  const scriptsEndRef = useRef<HTMLDivElement>(null);

  // 전체 대본 목록 로드
  const loadScripts = async () => {
    if (!eventId) return;

    try {
      console.log('useScript - 전체 대본 API 호출 시작:', eventId);
      setLoading(true);
      setError(null);
      const data = await ScriptAPI.scriptApi.getEventScripts(eventId);
      console.log('useScript - 전체 대본 API 응답:', data);
      const list: ScriptItem[] = data.result?.scripts || [];
      setScripts(list);
      setCurrentIndex(0);
      console.log('useScript - 전체 대본 로드 완료:', list.length, '개');
    } catch (err) {
      console.error('대본 로드 실패:', err);
      setError(err instanceof Error ? err.message : '대본 로딩 실패');
    } finally {
      setLoading(false);
    }
  };

  // 현재 아티스트의 대본 로드
  const loadCurrentArtistScript = async () => {
    if (!eventId || !currentArtistUuid) return;

    try {
      console.log('useScript - 아티스트별 대본 API 호출 시작:', eventId, currentArtistUuid);
      setLoading(true);
      setError(null);
      const data = await ScriptAPI.scriptApi.getArtistScript(eventId, currentArtistUuid);
      console.log('useScript - 아티스트별 대본 API 응답:', data);
      setCurrentScript(data.result);
    } catch (err) {
      console.error('현재 아티스트 대본 로드 실패:', err);
      
      // UUID 형식 검증
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      if (!uuidRegex.test(currentArtistUuid)) {
        console.warn('유효하지 않은 artistUuid 형식:', currentArtistUuid);
        // 🆕 유효하지 않은 UUID 제거
        sessionStorage.removeItem('currentArtistUuid');
        setError('유효하지 않은 아티스트 UUID입니다. 세션이 초기화되었습니다.');
      } else {
        // 아티스트별 대본이 없을 수 있으므로 에러를 표시하지 않음
        setCurrentScript(null);
      }
    } finally {
      setLoading(false);
    }
  };

  // 대본 수정
  const updateScript = async (artistUuid: string, content: string) => {
    if (!eventId) return;

    try {
      setLoading(true);
      setError(null);
      await ScriptAPI.scriptApi.updateArtistScript(eventId, { artistUuid, content });
      
      // 수정 후 전체 목록 다시 로드
      await loadScripts();
      
      // 현재 아티스트 대본도 업데이트
      if (currentArtistUuid === artistUuid) {
        setCurrentScript({ artistUuid, content });
      }
      
      setIsEditing(false);
    } catch (err) {
      console.error('대본 수정 실패:', err);
      setError(err instanceof Error ? err.message : '대본 수정 실패');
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

  // 대기실에서 전체 대본 로드
  useEffect(() => {
    if (eventId && !currentArtistUuid) {
      console.log('useScript - 대기실에서 전체 대본 로드 시작:', eventId);
      loadScripts();
    }
  }, [eventId, currentArtistUuid]);

  // 영상통화에서 현재 아티스트 대본 로드
  useEffect(() => {
    if (eventId && currentArtistUuid) {
      console.log('useScript - 영상통화에서 아티스트별 대본 로드 시작:', eventId, currentArtistUuid);
      loadCurrentArtistScript();
    }
  }, [eventId, currentArtistUuid]);

  useEffect(() => {
    scrollToBottom();
  }, [scripts, currentScript]);

  return {
    scripts,
    currentScript,
    loading,
    error,
    currentIndex,
    scriptsEndRef,
    nextScript,
    prevScript,
    refetch: loadScripts,
    setCurrentIndex,
    updateScript,
    isEditing,
    setIsEditing,
  };
};
