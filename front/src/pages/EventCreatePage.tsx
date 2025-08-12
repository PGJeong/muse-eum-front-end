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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-nav">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            접근 권한 없음
          </h2>
          <p className="text-gray-600 mb-4">이벤트 생성은 매니저 권한이 필요합니다.</p>
          <Link
            to="/events"
            className="inline-block px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            이벤트 목록으로 돌아가기
          </Link>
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
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">이벤트 생성</h1>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-800">기본 정보</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    이벤트 이름 *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="이벤트 이름을 입력하세요"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="imageFile" className="block text-sm font-medium text-gray-700 mb-2">
                    이벤트 이미지 *
                  </label>
                  <input
                    type="file"
                    id="imageFile"
                    accept=".jpg,.jpeg,.png,.gif,.webp"
                    onChange={handleImageChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.imageUrl ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    이미지 파일(.jpg, .jpeg, .png, .gif, .webp)만 업로드 가능합니다.
                  </p>
                  {imageFile && (
                    <p className="mt-2 text-sm text-green-600">
                      선택된 이미지: {imageFile.name}
                    </p>
                  )}
                  {errors.imageUrl && (
                    <p className="mt-1 text-sm text-red-600">{errors.imageUrl}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-800">시간 정보</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="startAt" className="block text-sm font-medium text-gray-700 mb-2">
                    시작 시간 *
                  </label>
                  <input
                    type="datetime-local"
                    id="startAt"
                    name="startAt"
                    value={formData.startAt}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.startAt ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.startAt && (
                    <p className="mt-1 text-sm text-red-600">{errors.startAt}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="endAt" className="block text-sm font-medium text-gray-700 mb-2">
                    종료 시간 *
                  </label>
                  <input
                    type="datetime-local"
                    id="endAt"
                    name="endAt"
                    value={formData.endAt}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.endAt ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.endAt && (
                    <p className="mt-1 text-sm text-red-600">{errors.endAt}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-800">통화 설정</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="calltime" className="block text-sm font-medium text-gray-700 mb-2">
                    총 통화시간 (초) *
                  </label>
                  <input
                    type="number"
                    id="calltime"
                    name="calltime"
                    value={formData.calltime.toString()}
                    onChange={handleNumberChange}
                    min="1"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.calltime ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="300"
                  />
                  {errors.calltime && (
                    <p className="mt-1 text-sm text-red-600">{errors.calltime}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="breaktime" className="block text-sm font-medium text-gray-700 mb-2">
                    쉬는 시간 (초)
                  </label>
                  <input
                    type="number"
                    id="breaktime"
                    name="breaktime"
                    value={formData.breaktime.toString()}
                    onChange={handleNumberChange}
                    min="0"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.breaktime ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="60"
                  />
                  {errors.breaktime && (
                    <p className="mt-1 text-sm text-red-600">{errors.breaktime}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-800">공지사항 및 설명</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="notice" className="block text-sm font-medium text-gray-700 mb-2">
                    공지사항
                  </label>
                  <textarea
                    id="notice"
                    name="notice"
                    value={formData.notice}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="이벤트에 대한 공지사항을 입력하세요"
                  />
                </div>
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    이벤트 설명
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="이벤트에 대한 설명을 입력하세요"
                  />
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-800">팬 목록 업로드</h2>
              <div>
                <label htmlFor="fanList" className="block text-sm font-medium text-gray-700 mb-2">
                  팬 목록 엑셀 파일 *
                </label>
                <input
                  type="file"
                  id="fanList"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="mt-1 text-sm text-gray-500">
                  엑셀 파일(.xlsx, .xls)만 업로드 가능합니다.
                </p>
                {excelFile && (
                  <p className="mt-2 text-sm text-green-600">
                    선택된 파일: {excelFile.name}
                  </p>
                )}
              </div>
            </div>
            
            {/* 아티스트 선택 */}
            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-800">참여 아티스트 선택</h2>
              {isLoadingArtists ? (
                <div className="text-gray-500">아티스트 목록을 불러오는 중...</div>
              ) : artists.length === 0 ? (
                <div className="text-gray-500">표시할 아티스트가 없습니다.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {artists.map((artist) => {
                    const checked = selectedArtistUuids.includes(artist.uuid);
                    return (
                      <label
                        key={artist.uuid}
                        className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                          checked ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 text-blue-600"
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
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {artist.profileImg ? (
                              <img src={artist.profileImg} alt={artist.name} className="w-full h-full object-cover" />
                            ) : (
                              <svg className="w-6 h-6 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                            )}
                          </div>
                          <div className="text-sm font-medium text-gray-800">{artist.name}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
              {artistError && (
                <p className="mt-2 text-sm text-red-600">{artistError}</p>
              )}
              {selectedArtistUuids.length > 0 && (
                <p className="mt-2 text-sm text-gray-600">선택된 아티스트: {selectedArtistUuids.length}명</p>
              )}
            </div>

            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <Link
                to="/events"
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                취소
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    생성 중...
                  </>
                ) : (
                  '이벤트 생성'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventCreatePage;