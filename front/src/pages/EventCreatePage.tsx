import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventAPI } from '../api/event';
import type { EventCreateResponse } from '../types/event';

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // 에러 메시지 초기화
    if (errors[name as keyof EventCreateForm]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const numValue = value === '' ? 0 : parseInt(value) || 0;
    setFormData(prev => ({
      ...prev,
      [name]: numValue
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 이미지 파일 확장자 검증
      const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      if (!allowedExtensions.includes(fileExtension)) {
        alert('이미지 파일(.jpg, .jpeg, .png, .gif, .webp)만 업로드 가능합니다.');
        return;
      }
      
      setImageFile(file);
      // 이미지 URL을 파일명으로 설정 (실제로는 서버에서 처리)
      setFormData(prev => ({
        ...prev,
        imageUrl: file.name
      }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 엑셀 파일 확장자 검증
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

    if (formData.startAt && formData.endAt && new Date(formData.startAt) >= new Date(formData.endAt)) {
      newErrors.endAt = '종료 시간은 시작 시간보다 늦어야 합니다.';
    }

    if (formData.calltime <= 0) {
      newErrors.calltime = '총 통화시간은 0보다 커야 합니다.';
    }

    if (formData.breaktime < 0) {
      newErrors.breaktime = '쉬는 시간은 0 이상이어야 합니다.';
    }

    if (!imageFile) {
      alert('이벤트 이미지를 업로드해주세요.');
      return false;
    }

    if (!excelFile) {
      alert('팬 목록 엑셀 파일을 업로드해주세요.');
      return false;
    }

    // 파일 크기 검증 (10MB 제한)
    if (imageFile && imageFile.size > 10 * 1024 * 1024) {
      alert('이미지 파일 크기는 10MB 이하여야 합니다.');
      return false;
    }

    if (excelFile && excelFile.size > 5 * 1024 * 1024) {
      alert('엑셀 파일 크기는 5MB 이하여야 합니다.');
      return false;
    }

    setErrors(newErrors as Partial<EventCreateForm>);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      
      // userInfo 객체 생성 (서버 요구사항에 맞게)
      const userInfo = {
        name: formData.name.trim(),
        startAt: formData.startAt,
        endAt: formData.endAt,
        breaktime: formData.breaktime,
        calltime: formData.calltime,
        notice: formData.notice || '',
        description: formData.description || ''
      };

      // userInfo를 JSON 문자열로 변환하여 추가
      formDataToSend.append('userInfo', JSON.stringify(userInfo));

      // 이미지 파일 추가 (실제 파일로 전송)
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }

      // 엑셀 파일 추가 (실제 파일로 전송)
      if (excelFile) {
        formDataToSend.append('fanList', excelFile);
      }

      // 디버깅을 위한 FormData 내용 출력
      console.log('📤 전송할 FormData 내용:');
      console.log('📋 userInfo:', userInfo);
      console.log('📁 imageFile:', imageFile?.name, imageFile?.size, 'bytes');
      console.log('📁 excelFile:', excelFile?.name, excelFile?.size, 'bytes');
      for (let [key, value] of formDataToSend.entries()) {
        if (value instanceof File) {
          console.log(`${key}:`, value.name, value.size, 'bytes', value.type);
        } else {
          console.log(`${key}:`, value);
        }
      }

      // 실제 API 호출
      const response: EventCreateResponse = await eventAPI.createEvent(formDataToSend);
      
      if (response.isSuccess) {
        alert('이벤트가 성공적으로 생성되었습니다.');
        navigate('/events');
      } else {
        alert(response.message || '이벤트 생성에 실패했습니다.');
      }
      
    } catch (error: any) {
      console.error('이벤트 생성 중 오류가 발생했습니다:', error);
      
      // 서버에서 받은 에러 메시지가 있으면 표시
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
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">이벤트 생성</h1>
        </div>

        {/* 폼 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 기본 정보 섹션 */}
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

            {/* 시간 정보 섹션 */}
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

            {/* 통화 설정 섹션 */}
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

            {/* 공지사항 및 설명 섹션 */}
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

            {/* 팬 목록 업로드 섹션 */}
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

            {/* 제출 버튼 */}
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