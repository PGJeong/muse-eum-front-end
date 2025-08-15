import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { eventAPI } from '@/api/event'
import { useAuthStore } from '@/store/useAuthStore'
import { isManager } from '@/utils/role'
import type { EventCreateResponse } from '@/types/event'
import { artistAPI } from '@/api/auth'
import type { ArtistInfo, ArtistListResponse } from '@/types/auth'

interface EventCreateForm {
  name: string;
  imageUrl: string;
  startAt: string;
  endAt: string;
  breaktime: number;
  calltime: number;
  notice: string;
  description: string;
}

const EventCreatePage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  
  // 매니저 역할 확인
  const canCreateEvent = isAuthenticated && user && isManager(user);
  
  // 매니저가 아닌 경우 접근 권한 없음 페이지 표시
  if (!canCreateEvent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F9F2C9] via-[#FFDEF5] to-[#CCE9FF] flex items-center justify-center pt-nav">
        <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-white/20">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              접근 권한 없음
            </h2>
            <p className="text-gray-600 mb-6 text-lg">이벤트 생성은 매니저 권한이 필요합니다.</p>
            <Link
              to="/events"
              className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 transform"
            >
              이벤트 목록으로 돌아가기
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [formData, setFormData] = useState<EventCreateForm>({
    name: '',
    imageUrl: '',
    startAt: '',
    endAt: '',
    breaktime: 0,
    calltime: 0,
    notice: '',
    description: ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<EventCreateForm>>({});
  const [artistError, setArtistError] = useState<string | null>(null);

  const [artists, setArtists] = useState<ArtistInfo[]>([]);
  const [isLoadingArtists, setIsLoadingArtists] = useState<boolean>(false);
  const [selectedArtistUuids, setSelectedArtistUuids] = useState<string[]>([]);

  useEffect(() => {
    const fetchArtists = async () => {
      setIsLoadingArtists(true);
      try {
        const res: ArtistListResponse = await artistAPI.getArtistList();
        const list = res?.result?.content ?? [];
        setArtists(list);
      } catch (e) {
        console.error('아티스트 목록을 불러오지 못했습니다.', e);
      } finally {
        setIsLoadingArtists(false);
      }
    };
    fetchArtists();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev: EventCreateForm) => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name as keyof EventCreateForm]) {
      setErrors((prev: Partial<EventCreateForm>) => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const numValue = value === '' ? 0 : parseInt(value) || 0;
    setFormData((prev: EventCreateForm) => ({
      ...prev,
      [name]: numValue
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      if (!allowedExtensions.includes(fileExtension)) {
        alert('이미지 파일(.jpg, .jpeg, .png, .gif, .webp)만 업로드 가능합니다.');
        return;
      }
      
      setImageFile(file);
      setFormData((prev: EventCreateForm) => ({
        ...prev,
        imageUrl: file.name
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedExtensions = ['.xlsx', '.xls'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      if (!allowedExtensions.includes(fileExtension)) {
        alert('엑셀 파일(.xlsx, .xls)만 업로드 가능합니다.');
        return;
      }
      
      setExcelFile(file);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = '이벤트 이름을 입력해주세요.';
    }

    if (!formData.startAt) {
      newErrors.startAt = '시작 시간을 입력해주세요.';
    }

    if (!formData.endAt) {
      newErrors.endAt = '종료 시간을 입력해주세요.';
    }

    // 유효한 날짜 형식 및 순서 확인
    const startDate = formData.startAt ? new Date(formData.startAt) : null;
    const endDate = formData.endAt ? new Date(formData.endAt) : null;
    if (startDate && isNaN(startDate.getTime())) {
      newErrors.startAt = '올바른 시작 시간을 입력해주세요.';
    }
    if (endDate && isNaN(endDate.getTime())) {
      newErrors.endAt = '올바른 종료 시간을 입력해주세요.';
    }
    if (startDate && endDate && startDate >= endDate) {
      newErrors.endAt = '종료 시간은 시작 시간보다 늦어야 합니다.';
    }

    if (formData.calltime <= 0) {
      newErrors.calltime = '총 통화시간은 0보다 커야 합니다.';
    }

    if (formData.breaktime < 0) {
      newErrors.breaktime = '쉬는 시간은 0 이상이어야 합니다.';
    }

    // 아티스트 선택 검증
    if (!selectedArtistUuids.length) {
      setArtistError('참여할 아티스트를 최소 1명 이상 선택해주세요.');
    } else {
      setArtistError(null);
    }

    if (!imageFile) {
      alert('이벤트 이미지를 업로드해주세요.');
      return false;
    }

    if (!excelFile) {
      alert('팬 목록 엑셀 파일을 업로드해주세요.');
      return false;
    }

    if (imageFile && imageFile.size > 10 * 1024 * 1024) {
      alert('이미지 파일 크기는 10MB 이하여야 합니다.');
      return false;
    }

    if (excelFile && excelFile.size > 5 * 1024 * 1024) {
      alert('엑셀 파일 크기는 5MB 이하여야 합니다.');
      return false;
    }

    setErrors(newErrors as Partial<EventCreateForm>);
    return Object.keys(newErrors).length === 0 && selectedArtistUuids.length > 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      
      // 백엔드가 UTC ISO 문자열(예: 2025-08-07T08:30:25.612Z)을 기대하므로 변환
      const startAtIso = new Date(formData.startAt).toISOString();
      const endAtIso = new Date(formData.endAt).toISOString();

      // JSON 블롭(eventInfo) 사용하지 않고 각 필드를 개별 키로 전송
      formDataToSend.append('name', formData.name.trim());
      formDataToSend.append('startAt', startAtIso);
      formDataToSend.append('endAt', endAtIso);
      formDataToSend.append('breaktime', String(formData.breaktime));
      formDataToSend.append('calltime', String(formData.calltime));
      formDataToSend.append('notice', formData.notice || '');
      formDataToSend.append('description', formData.description || '');
      // description은 요구사항에 없으므로 전송하지 않음
      // 아티스트 UUID는 하나의 키에 콤마로 연결하여 전송
      formDataToSend.append('artistUuids', selectedArtistUuids.join(','));

      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }

      if (excelFile) {
        formDataToSend.append('fanList', excelFile);
      }

      const response: EventCreateResponse = await eventAPI.createEvent(formDataToSend);
      
      if (response.isSuccess) {
        alert('이벤트가 성공적으로 생성되었습니다.');
        navigate('/events');
      } else {
        alert(response.message || '이벤트 생성에 실패했습니다.');
      }
      
    } catch (error: any) {
      console.error('이벤트 생성 중 오류가 발생했습니다:', error);
      
      if (error.response?.data?.message) {
        alert(`이벤트 생성 실패: ${error.response.data.message}`);
      } else if (error.response?.status === 400) {
        alert('잘못된 요청입니다. 입력 정보를 확인해주세요.');
      } else if (error.response?.status === 401) {
        alert('인증이 필요합니다. 다시 로그인해주세요.');
      } else if (error.response?.status === 413) {
        alert('파일 크기가 너무 큽니다. 더 작은 파일을 업로드해주세요.');
      } else {
        alert('이벤트 생성에 실패했습니다. 다시 시도해주세요.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9F2C9] via-[#FFDEF5] to-[#CCE9FF] pt-nav">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 현대적인 헤더 섹션 */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent mb-4">
              이벤트 생성
            </h1>
            <p className="text-gray-600 text-lg">
              새로운 이벤트를 만들어보세요
            </p>
          </div>

          {/* 뒤로가기 버튼 */}
          <div className="flex justify-end mb-6">
            <Link
              to="/events"
              className="px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors duration-200 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              이벤트 목록으로
            </Link>
          </div>

          {/* Main Content */}
          <main>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <form onSubmit={handleSubmit} className="p-8">
              {/* 기본 정보 섹션 */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900">기본 정보</h2>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                        이벤트 이름 *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                          errors.name ? 'border-red-300 bg-red-50' : 'border-slate-300 hover:border-slate-400'
                        }`}
                        placeholder="이벤트 이름을 입력하세요"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5">
                          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="imageFile" className="block text-sm font-medium text-slate-700 mb-2">
                        이벤트 이미지 *
                      </label>
                      <div className="relative">
                        <input
                          type="file"
                          id="imageFile"
                          accept=".jpg,.jpeg,.png,.gif,.webp"
                          onChange={handleImageChange}
                          className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 hover:border-slate-400 transition-all duration-200 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        {imageFile && (
                          <div className="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-md">
                            <p className="text-sm text-emerald-700 flex items-center gap-1.5">
                              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              선택된 이미지: {imageFile.name}
                            </p>
                          </div>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-slate-500">
                        이미지 파일(.jpg, .jpeg, .png, .gif, .webp)만 업로드 가능합니다.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="startAt" className="block text-sm font-medium text-slate-700 mb-2">
                        시작 시간 *
                      </label>
                      <input
                        type="datetime-local"
                        id="startAt"
                        name="startAt"
                        value={formData.startAt}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                          errors.startAt ? 'border-red-300 bg-red-50' : 'border-slate-300 hover:border-slate-400'
                        }`}
                      />
                      {errors.startAt && (
                        <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5">
                          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          {errors.startAt}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="endAt" className="block text-sm font-medium text-slate-700 mb-2">
                        종료 시간 *
                      </label>
                      <input
                        type="datetime-local"
                        id="endAt"
                        name="endAt"
                        value={formData.endAt}
                        onChange={handleInputChange}
                        className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                          errors.endAt ? 'border-red-300 bg-red-50' : 'border-slate-300 hover:border-slate-400'
                        }`}
                      />
                      {errors.endAt && (
                        <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5">
                          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          {errors.endAt}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 통화 설정 섹션 */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900">통화 설정</h2>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <label htmlFor="calltime" className="block text-sm font-medium text-slate-700 mb-2">
                      총 통화시간 (초) *
                    </label>
                    <input
                      type="number"
                      id="calltime"
                      name="calltime"
                      value={formData.calltime.toString()}
                      onChange={handleNumberChange}
                      min="1"
                      className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                        errors.calltime ? 'border-red-300 bg-red-50' : 'border-slate-300 hover:border-slate-400'
                      }`}
                      placeholder="300"
                    />
                    {errors.calltime && (
                      <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5">
                        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.calltime}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="breaktime" className="block text-sm font-medium text-slate-700 mb-2">
                      쉬는 시간 (초)
                    </label>
                    <input
                      type="number"
                      id="breaktime"
                      name="breaktime"
                      value={formData.breaktime.toString()}
                      onChange={handleNumberChange}
                      min="0"
                      className={`w-full px-3 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                        errors.breaktime ? 'border-red-300 bg-red-50' : 'border-slate-300 hover:border-slate-400'
                      }`}
                      placeholder="60"
                    />
                    {errors.breaktime && (
                      <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5">
                        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.breaktime}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* 공지사항 및 설명 섹션 */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900">공지사항 및 설명</h2>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="notice" className="block text-sm font-medium text-slate-700 mb-2">
                      공지사항
                    </label>
                    <textarea
                      id="notice"
                      name="notice"
                      value={formData.notice}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 hover:border-slate-400 transition-all duration-200 resize-none"
                      placeholder="이벤트에 대한 공지사항을 입력하세요"
                    />
                  </div>
                  <div>
                    <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-2">
                      이벤트 설명
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 hover:border-slate-400 transition-all duration-200 resize-none"
                      placeholder="이벤트에 대한 설명을 입력하세요"
                    />
                  </div>
                </div>
              </div>

              {/* 팬 목록 업로드 섹션 */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-rose-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900">팬 목록 업로드</h2>
                </div>
                <div>
                  <label htmlFor="fanList" className="block text-sm font-medium text-slate-700 mb-2">
                    팬 목록 엑셀 파일 *
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      id="fanList"
                      accept=".xlsx,.xls"
                      onChange={handleFileChange}
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 hover:border-slate-400 transition-all duration-200 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100"
                    />
                    {excelFile && (
                      <div className="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-md">
                        <p className="text-sm text-emerald-700 flex items-center gap-1.5">
                          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          선택된 파일: {excelFile.name}
                        </p>
                      </div>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-slate-500">
                    엑셀 파일(.xlsx, .xls)만 업로드 가능합니다.
                  </p>
                </div>
              </div>
              
              {/* 아티스트 선택 섹션 */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900">참여 아티스트 선택</h2>
                </div>
                {isLoadingArtists ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                    <span className="ml-3 text-gray-600">아티스트 목록을 불러오는 중...</span>
                  </div>
                ) : artists.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    표시할 아티스트가 없습니다.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {artists.map((artist) => {
                      const checked = selectedArtistUuids.includes(artist.uuid);
                      return (
                        <label
                          key={artist.uuid}
                          className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm group ${
                            checked 
                              ? 'border-indigo-500 bg-indigo-50 shadow-sm' 
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="h-4 w-4 text-indigo-600 rounded focus:ring-indigo-500"
                            checked={checked}
                            onChange={(e) => {
                              setSelectedArtistUuids((prev) => {
                                if (e.target.checked) {
                                  return [...prev, artist.uuid];
                                }
                                return prev.filter((id) => id !== artist.uuid);
                              });
                              if (artistError) setArtistError(null);
                            }}
                          />
                          <div className="flex items-center gap-3 flex-1">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 flex items-center justify-center ring-1 ring-slate-300">
                              {artist.profileImg ? (
                                <img src={artist.profileImg} alt={artist.name} className="w-full h-full object-cover" />
                              ) : (
                                <svg className="w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                              )}
                            </div>
                            <div className="text-sm font-medium text-slate-800 group-hover:text-indigo-700 transition-colors">
                              {artist.name}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
                {artistError && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600 flex items-center gap-1.5">
                      <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {artistError}
                    </p>
                  </div>
                )}
                {selectedArtistUuids.length > 0 && (
                  <div className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <p className="text-sm text-indigo-700 flex items-center gap-1.5">
                      <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      선택된 아티스트: {selectedArtistUuids.length}명
                    </p>
                  </div>
                )}
              </div>

              {/* 버튼 섹션 */}
              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-slate-200">
                <Link
                  to="/events"
                  className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 hover:border-slate-400 transition-all duration-200 text-center"
                >
                  취소
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      생성 중...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      이벤트 생성
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </main>
        </div>
      </div>
    </div>
  );
};

export default EventCreatePage;