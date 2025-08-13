import React, { useState, useEffect } from 'react'
import { archiveAPI } from '../../api/archive'
import { saveMergedPhoto } from '../../utils/smileLocalStore'
import { getMockSmileCandidates, getMockSmileSelection, getMockSmileStatusUpdate } from '../../mocks/photobookMockData'
import type { Member, SmileCandidatesResponse } from '../../types/photobook'
import PhotoZoomModal from './SmileDetectionModal/PhotoZoomModal'

interface SmileDetectionModalProps {
  isOpen: boolean
  onClose: () => void
  photobookId: string
  members: Member[]
  eventTitle: string
  eventImageUrl?: string
  onSmileDetectionComplete?: () => void
}

interface SelectedPhotos {
  [memberId: string]: string[]
}

interface MergedPhotos {
  [memberId: string]: string // 각 멤버당 합성된 1장의 사진 URL
}

const SmileDetectionModal: React.FC<SmileDetectionModalProps> = ({
  isOpen,
  onClose,
  photobookId,
  members,
  eventTitle,
  eventImageUrl,
  onSmileDetectionComplete
}) => {
  const [currentMemberIndex, setCurrentMemberIndex] = useState(0)
  const [selectedPhotos, setSelectedPhotos] = useState<SelectedPhotos>({})
  const [candidates, setCandidates] = useState<SmileCandidatesResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(0)
  const [expandedImage, setExpandedImage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [showFinalResult, setShowFinalResult] = useState(false)
  const [mergedPhotos, setMergedPhotos] = useState<MergedPhotos>({})
  
  // 최종 결과에서 한장씩 넘기기 위한 상태
  const [currentFinalPhotoIndex, setCurrentFinalPhotoIndex] = useState(0)
  
  // 사진 확대 모달 상태
  const [showPhotoZoom, setShowPhotoZoom] = useState(false)
  const [zoomedImageUrl, setZoomedImageUrl] = useState('')
  const [zoomedImageAlt, setZoomedImageAlt] = useState('')

  // 2단계 모달 상태 추가
  const [currentStep, setCurrentStep] = useState<'photo-selection' | 'frame-selection'>('photo-selection')
  const [frameColor, setFrameColor] = useState<'white' | 'black'>('white')
  const [showEventDate, setShowEventDate] = useState(false)
  const [eventDate, setEventDate] = useState<string>('')
  const [frameType, setFrameType] = useState<'solid' | 'special'>('solid')
  const [specialFrameType, setSpecialFrameType] = useState<'blur' | 'gradient'>('blur')
  const [gradientColor1, setGradientColor1] = useState<string>('#3B82F6') // 파란색
  const [gradientColor2, setGradientColor2] = useState<string>('#8B5CF6') // 보라색
  const [specialFrameDateColor, setSpecialFrameDateColor] = useState<'white' | 'black'>('white')

  const currentMember = members[currentMemberIndex]
  const currentMemberSelected = selectedPhotos[currentMember?.id] || []
  const totalPages = 2 // 8장을 4장씩 나누면 2페이지
  const photosPerPage = 4

  // 웃음탐지 후보 이미지 로드
  // 모달이 열리거나 현재 멤버가 변경될 때마다 새 후보를 로드
  useEffect(() => {
    if (isOpen) {
      loadCandidates()
    }
  }, [isOpen, currentMemberIndex])

  // 이벤트 정보 로드 (임시로 하드코딩)
  useEffect(() => {
    if (isOpen) {
      // 임시로 현재 날짜 사용
      const today = new Date()
      const formattedDate = today.toISOString().split('T')[0] // yyyy-mm-dd 형식
      setEventDate(formattedDate)
    }
  }, [isOpen])

  const loadCandidates = async () => {
    try {
      setLoading(true)
      let response: SmileCandidatesResponse

      // 실제 API 우선 시도 (현재 멤버의 ID를 artistUuid로 사용)
      try {
        const currentMemberId = currentMember?.id
        if (!currentMemberId) {
          console.error('현재 멤버 ID가 없습니다.')
          return
        }
        
        console.log('웃음탐지 후보 API 호출:', { photobookId, artistUuid: currentMemberId })
        response = await archiveAPI.getSmileCandidates(photobookId, currentMemberId)
        console.log('웃음탐지 후보 (실제 API):', response)
        } catch (err) {
          console.log('백엔드 연결 실패, 목업 데이터 사용:', err)
        console.log('에러 상세:', (err as any)?.response?.data || (err as any)?.message)
          response = getMockSmileCandidates(photobookId)
      }

      if (response.isSuccess) {
        setCandidates(response)
        // 현재 멤버가 바뀌면 이전 선택을 초기화하여 혼선을 방지
        const memberId = currentMember?.id
        if (memberId) {
          setSelectedPhotos(prev => ({
            ...prev,
            [memberId]: prev[memberId] ?? []
          }))
        }
      }
    } catch (err) {
      console.error('웃음탐지 후보 로드 실패:', err)
    } finally {
      setLoading(false)
    }
  }

  // 사진 선택/해제
  const togglePhotoSelection = (imageUrl: string) => {
    if (!currentMember) return

    const memberId = currentMember.id
    const currentSelected = selectedPhotos[memberId] || []
    
    if (currentSelected.includes(imageUrl)) {
      // 선택 해제
      const newSelected = currentSelected.filter(url => url !== imageUrl)
      setSelectedPhotos(prev => ({
        ...prev,
        [memberId]: newSelected
      }))
    } else {
      // 선택 (최대 4장)
      if (currentSelected.length < 4) {
        const newSelected = [...currentSelected, imageUrl]
        setSelectedPhotos(prev => ({
          ...prev,
          [memberId]: newSelected
        }))
      }
    }
  }

  // 현재 페이지의 사진들
  const getCurrentPagePhotos = () => {
    if (!candidates?.result.imageUrl) return []
    const startIndex = currentPage * photosPerPage
    return candidates.result.imageUrl.slice(startIndex, startIndex + photosPerPage)
  }

  // 프레임 이미지 경로 (public 폴더에 저장했다고 가정)




  // Base64를 통한 이미지 합성 (CORS 우회) - 프레임 설정 포함
  const createMergedPhotoWithBase64 = async (imageUrls: string[]): Promise<string> => {
    if (imageUrls.length !== 4) {
      console.error('4장의 이미지가 필요합니다.');
      return '';
    }

    // Canvas 생성
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      console.error('Canvas context를 가져올 수 없습니다.');
      return '';
    }

    // 이미지를 Base64로 변환하는 함수
    const imageToBase64 = (url: string): Promise<string> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        // 반드시 src 설정 전에 crossOrigin 설정
        img.crossOrigin = 'anonymous';
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context를 가져올 수 없습니다.'));
            return;
          }
          
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          
          try {
            const dataURL = canvas.toDataURL('image/jpeg', 0.8);
            resolve(dataURL);
          } catch (error) {
            reject(error);
          }
        };
        
        img.onerror = () => {
          // CORS 에러시 개발환경에서만 프록시 시도
          if (import.meta.env.DEV) {
            console.log('Base64 변환 CORS 실패, 프록시 시도:', url);
            
            // 성공하는 프록시 서버만 사용
            const proxyServers = [
              `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`, // 가장 안정적
              `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}` // 빠르고 안정적
            ];
            
            // 병렬로 모든 프록시 시도 (가장 빠른 응답 사용)
            console.log('병렬 프록시 시도 시작...');
            
            const proxyPromises = proxyServers.map((proxyUrl, index) => {
              return fetch(proxyUrl)
                .then(response => {
                  if (!response.ok) {
                    throw new Error(`프록시 ${index + 1} 응답 오류: ${response.status}`);
                  }
                  return response.blob();
                })
                .then(blob => {
                  const reader = new FileReader();
                  return new Promise<string>((resolve, reject) => {
                    reader.onload = () => {
                      console.log(`프록시 ${index + 1} 성공:`, url);
                      resolve(reader.result as string);
                    };
                    reader.onerror = () => {
                      reject(new Error(`프록시 ${index + 1} 변환 실패`));
                    };
                    reader.readAsDataURL(blob);
                  });
                })
                .catch((error) => {
                  console.log(`프록시 ${index + 1} 실패:`, error.message);
                  throw error;
                });
            });
            
            // 가장 빠른 응답을 사용
            Promise.any(proxyPromises)
              .then(result => resolve(result))
              .catch(() => {
                reject(new Error(`모든 프록시 실패, 이미지 변환 불가: ${url}`));
              });
          } else {
            reject(new Error(`이미지 로드 실패: ${url}`));
          }
        };
        
        img.src = url;
      });
    };

    try {
      // 4장의 이미지를 Base64로 변환
      const base64Promises = imageUrls.map(async (url, index) => {
        try {
          const base64 = await imageToBase64(url);
          console.log(`이미지 ${index + 1} Base64 변환 성공`);
          return base64;
        } catch (error) {
          console.warn(`이미지 ${index + 1} Base64 변환 실패:`, error);
          return url; // 실패시 원본 URL 사용
        }
      });
      
      const base64Images = await Promise.all(base64Promises);
      
      // Base64 이미지들을 Canvas에 로드 (CORS 고려)
      const imagePromises = base64Images.map(async (base64, index) => {
        try {
          return await new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            // Base64 이미지는 crossOrigin 설정 불필요 (로컬 데이터)
            img.onload = () => {
              console.log(`Base64 이미지 ${index + 1} 로드 성공:`, img.width, 'x', img.height);
              resolve(img);
            };
            img.onerror = () => {
              console.error(`Base64 이미지 ${index + 1} 로드 실패:`, base64.substring(0, 50) + '...');
              reject(new Error(`이미지 ${index + 1} 로드 실패`));
            };
            img.src = base64;
          });
        } catch (error) {
          console.warn(`이미지 ${index + 1} 로드 실패:`, error);
          return null;
        }
      });
      
      const loadedImages = await Promise.all(imagePromises);
      const [img1, img2, img3, img4] = loadedImages;
      
      // 모든 이미지가 로드 실패한 경우
      if (!img1 && !img2 && !img3 && !img4) {
        throw new Error('모든 이미지 로드 실패');
      }

      // 네컷사진 캔버스 크기 설정 (미리보기와 동일한 구조)
       const firstImg = img1 || img2 || img3 || img4;
       const baseWidth = firstImg ? firstImg.width : 800;
       const baseHeight = firstImg ? firstImg.height : 600;
       
      // 미리보기와 동일한 비율 계산
      const framePadding = Math.round(baseWidth * 0.1); // 10% 좌우 패딩 (p-4와 유사)
      const imageGap = Math.round(baseWidth * 0.01); // 1% 간격 (gap-1과 유사)
      const bottomPadding = Math.round(baseWidth * 0.25); // 25% 하단 여백 (paddingBottom: 'calc(100% * 0.250)')
      
      // 전체 캔버스 크기 (미리보기와 동일한 구조)
      const canvasWidth = baseWidth + (framePadding * 2);
      const canvasHeight = (baseHeight * 4) + (imageGap * 3) + framePadding + bottomPadding;
       
       canvas.width = canvasWidth;
       canvas.height = canvasHeight;
       
      console.log('미리보기와 동일한 네컷사진 캔버스 크기:', canvasWidth, 'x', canvasHeight);

      // 프레임 배경 설정
      if (frameType === 'solid') {
        // 단색 프레임
        ctx.fillStyle = frameColor === 'white' ? '#ffffff' : '#000000';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      } else if (frameType === 'special' && specialFrameType === 'blur' && (eventImageUrl || img1)) {
        // 블러 프레임 - 이벤트 이미지 또는 첫 번째 이미지를 블러 처리하여 배경으로 사용
        try {
          // 블러 처리할 이미지 선택 (이벤트 이미지 우선, 없으면 첫 번째 사진)
          const blurImageUrl = eventImageUrl || imageUrls[0];
          
          // 이벤트 이미지를 로드하여 블러 처리
          const blurImage = new Image();
          blurImage.crossOrigin = 'anonymous';
          
                      await new Promise<void>((resolve, reject) => {
              const loadImageWithProxy = (url: string) => {
                blurImage.onload = () => {
                  try {
                    // 블러 효과를 적용하기 전에 클리핑 영역 설정
                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(0, 0, canvasWidth, canvasHeight); // 프레임 영역만 클리핑
                    ctx.clip();
                    
                    // 프레임 전체를 사진으로 채우고 블러 처리 (비율 유지하면서 꽉 채우기)
                    ctx.filter = 'blur(50px) brightness(0.9)';
                    
                    // 이미지 비율을 유지하면서 프레임을 꽉 채우기
                    const imageAspectRatio = blurImage.width / blurImage.height;
                    const canvasAspectRatio = canvasWidth / canvasHeight;
                    
                    let drawWidth, drawHeight, offsetX, offsetY;
                    
                    if (imageAspectRatio > canvasAspectRatio) {
                      // 이미지가 더 넓은 경우 - 높이에 맞춰 확대하고 좌우 자르기
                      drawHeight = canvasHeight;
                      drawWidth = drawHeight * imageAspectRatio;
                      offsetX = (canvasWidth - drawWidth) / 2;
                      offsetY = 0;
                    } else {
                      // 이미지가 더 높은 경우 - 너비에 맞춰 확대하고 상하 자르기
                      drawWidth = canvasWidth;
                      drawHeight = drawWidth / imageAspectRatio;
                      offsetX = 0;
                      offsetY = (canvasHeight - drawHeight) / 2;
                    }
                    
                    ctx.drawImage(blurImage, offsetX, offsetY, drawWidth, drawHeight);
                    ctx.filter = 'none'; // 필터 초기화
                    
                    ctx.restore();
                    resolve();
                  } catch (error) {
                    reject(error);
                  }
                };
                
                blurImage.onerror = () => {
                  // CORS 에러시 개발환경에서만 프록시 시도
                  if (import.meta.env.DEV) {
                    console.log('이벤트 이미지 CORS 실패, 프록시 시도:', url);
                    
                    // 성공하는 프록시 서버만 사용
                    const proxyServers = [
                      `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`, // 가장 안정적
                      `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}` // 빠르고 안정적
                    ];
                    
                    // 병렬로 모든 프록시 시도 (가장 빠른 응답 사용)
                    console.log('병렬 프록시 시도 시작...');
                    
                    const proxyPromises = proxyServers.map((proxyUrl, index) => {
                      return fetch(proxyUrl)
                        .then(response => {
                          if (!response.ok) {
                            throw new Error(`프록시 ${index + 1} 응답 오류: ${response.status}`);
                          }
                          return response.blob();
                        })
                        .then(blob => {
                          const reader = new FileReader();
                          return new Promise<string>((resolve, reject) => {
                            reader.onload = () => {
                              console.log(`프록시 ${index + 1} 성공:`, url);
                              resolve(reader.result as string);
                            };
                            reader.onerror = () => {
                              reject(new Error(`프록시 ${index + 1} 변환 실패`));
                            };
                            reader.readAsDataURL(blob);
                          });
                        })
                        .catch((error) => {
                          console.log(`프록시 ${index + 1} 실패:`, error.message);
                          throw error;
                        });
                    });
                    
                    // 가장 빠른 응답을 사용
                    Promise.any(proxyPromises)
                      .then(result => {
                        blurImage.src = result;
                      })
                      .catch(() => {
                        reject(new Error(`모든 프록시 실패, 이벤트 이미지 변환 불가: ${url}`));
                      });
                  } else {
                    reject(new Error(`이벤트 이미지 로드 실패: ${url}`));
                  }
                };
                
                // CORS 우회를 위한 프록시 시도
                if (url.includes('s3.ap-northeast-2.amazonaws.com')) {
                  // S3 이미지인 경우 crossOrigin 설정
                  blurImage.crossOrigin = 'anonymous';
                }
                blurImage.src = url;
              };
              
              loadImageWithProxy(blurImageUrl);
            });
        } catch (error) {
          console.warn('블러 프레임 생성 실패, 단색 프레임으로 대체:', error);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        }
      } else if (frameType === 'special' && specialFrameType === 'gradient') {
        // 그라데이션 프레임
        const gradient = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
        gradient.addColorStop(0, gradientColor1);
        gradient.addColorStop(1, gradientColor2);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      } else {
        // 기본값
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      }

      // 4장의 이미지를 세로로 배치 (미리보기와 동일한 구조)
       const imageAreaWidth = baseWidth;
       const imageAreaHeight = baseHeight;
       const images = [img1, img2, img3, img4];
       
       let loadedCount = 0;
       images.forEach((img, index) => {
         if (img) {
          // 이미지 위치 계산 (미리보기와 동일한 구조)
          const x = framePadding; // 좌측 패딩
          const y = framePadding + (index * (imageAreaHeight + imageGap)); // 세로로 배치 + 간격
           
           // 이미지 비율 유지하면서 크기 조정
           const aspectRatio = img.width / img.height;
           let drawWidth = imageAreaWidth;
           let drawHeight = drawWidth / aspectRatio;
           
           // 높이가 할당된 공간을 초과하면 높이에 맞춰 조정
           if (drawHeight > imageAreaHeight) {
             drawHeight = imageAreaHeight;
             drawWidth = drawHeight * aspectRatio;
           }
           
           // 중앙 정렬
           const centerX = x + (imageAreaWidth - drawWidth) / 2;
           const centerY = y + (imageAreaHeight - drawHeight) / 2;
           
           ctx.drawImage(img, centerX, centerY, drawWidth, drawHeight);
           loadedCount++;
           console.log(`이미지 ${index + 1} 캔버스에 그리기 완료`);
         } else {
           console.warn(`이미지 ${index + 1} 없음, 투명 배경으로 처리`);
         }
       });
       
      // 행사일 표시 (미리보기와 동일한 위치: bottom-2 right-2)
      if (showEventDate && eventDate) {
        // 프레임 타입에 따른 텍스트 색상 설정
        if (frameType === 'solid') {
          ctx.fillStyle = frameColor === 'white' ? '#000000' : '#ffffff';
        } else if (frameType === 'special') {
          // 스페셜 프레임에서는 사용자가 선택한 색상 사용
          ctx.fillStyle = specialFrameDateColor === 'white' ? '#ffffff' : '#000000';
        } else {
          // 기본값
          ctx.fillStyle = '#000000';
        }
        
        ctx.font = `${Math.round(canvasWidth * 0.015)}px Arial`; // text-xs와 유사한 크기
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        
        // 미리보기의 bottom-2 right-2와 동일한 위치
        const dateX = canvasWidth - (framePadding * 0.5); // right-2와 유사
        const dateY = canvasHeight - (framePadding * 0.5); // bottom-2와 유사
        
        ctx.fillText(eventDate, dateX, dateY);
        console.log('행사일 표시 완료 (미리보기와 동일한 위치):', eventDate);
      }
      
      console.log('프레임 포함 네컷사진 그리기 완료');
      
      console.log(`총 ${loadedCount}/4 이미지 합성 완료`);

      // Canvas를 data URL로 변환
      return canvas.toDataURL('image/jpeg', 0.8);
    } catch (error) {
      console.error('이미지 합성 중 오류 발생:', error);
      throw error;
    }
  };











  // 저장 버튼 클릭
  const handleSave = async () => {
    if (!currentMember) return
    if (currentMemberSelected.length !== 4) {
      alert('4장의 사진을 모두 선택해주세요.')
      return
    }

    setIsSaving(true)
    try {
      console.log('선택된 이미지들:', currentMemberSelected);
      
                      // 프론트엔드에서 이미지 합성 시도
                console.log('프론트엔드에서 이미지 합성 시작...');
                
                let mergedImageUrl: string;
                try {
                  // Base64를 통한 이미지 합성 시도 (가장 안정적)
                  console.log('Base64를 통한 이미지 합성 시도...');
                  mergedImageUrl = await createMergedPhotoWithBase64(currentMemberSelected);
                  console.log('Base64 이미지 합성 성공:', mergedImageUrl ? '성공' : '실패');
                } catch (base64Error) {
                  console.warn('Base64 이미지 합성 실패, 개별 이미지로 대체:', base64Error);
                  // 합성 실패시 개별 이미지들을 JSON으로 저장
                  const selectedImagesData = {
                    images: currentMemberSelected,
                    timestamp: new Date().toISOString(),
                    memberId: currentMember.id
                  };
                  mergedImageUrl = JSON.stringify(selectedImagesData);
                }

      // 로컬에 저장
      saveMergedPhoto(photobookId, currentMember.id, mergedImageUrl)

      // API 요청 데이터 구성 - 합성된 이미지 URL 또는 개별 이미지들
      const requestData = {
        artistUuid: currentMember.id,
        selectedImages: mergedImageUrl.startsWith('data:') ? [mergedImageUrl] : currentMemberSelected
      }

      // 실제 API 우선 시도
      let response
      try {
        // 프레임 선택 단계에서는 합성된 이미지를 저장
        if (currentStep === 'frame-selection') {
          response = await archiveAPI.saveSmileImage(photobookId, currentMember.id, mergedImageUrl)
          console.log('웃음탐지 이미지 저장 (실제 API):', response)
        } else {
          response = await archiveAPI.saveSmileSelection(photobookId, requestData)
          console.log('웃음탐지 선택 저장 (실제 API):', response)
        }
      } catch (err) {
        console.log('백엔드 연결 실패, 목업 데이터 사용:', err)
        if (currentStep === 'frame-selection') {
          // 프레임 선택 단계에서는 목업 응답 생성
          response = {
            httpStatus: "OK",
            isSuccess: true,
            message: "요청에 성공하였습니다.",
            code: 200,
            result: null
          }
          console.log('웃음탐지 이미지 저장 (목업):', response)
        } else {
          response = getMockSmileSelection(photobookId, [mergedImageUrl], currentMember.id)
          console.log('웃음탐지 선택 저장 (목업):', response)
        }
      }

      if (response.isSuccess) {
        // 최종 결과에 합성된 이미지 추가
        setMergedPhotos(prev => ({
          ...prev,
          [currentMember.id]: mergedImageUrl
        }))

        // 다음 멤버로 이동 또는 완료 처리
        if (currentMemberIndex < members.length - 1) {
          setCurrentMemberIndex(prev => prev + 1)
          setCurrentPage(0) // 다음 멤버로 넘어갈 때 페이지 초기화
          setCandidates(null) // 다음 멤버의 후보 이미지 다시 로드
          setCurrentStep('photo-selection') // 사진 선택 단계로 초기화
          // 다음 멤버 로드시 선택 목록 비우기 (해당 멤버 키 초기화)
          const nextMemberId = members[currentMemberIndex + 1]?.id
          if (nextMemberId) {
            setSelectedPhotos(prev => ({
              ...prev,
              [nextMemberId]: []
            }))
          }
        } else {
          // 모든 멤버 선택 완료
          console.log('모든 멤버 선택 완료, 웃음탐지 완료 처리 시작');
          await completeSmileDetection()
        }
      } else {
        alert(`사진 저장 실패: ${response.message}`)
      }
    } catch (error) {
      console.error('사진 저장 중 에러:', error)
      alert('사진 저장 중 오류가 발생했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  // 웃음탐지 완료 처리
  const completeSmileDetection = async () => {
    try {
      console.log('웃음탐지 완료 처리 시작...');
      
      // 실제 API 우선 시도
      let response
      try {
        response = await archiveAPI.updateSmileStatus(photobookId)
        console.log('웃음탐지 완료 처리 (실제 API):', response)
      } catch (err) {
        console.log('백엔드 연결 실패, 목업 데이터 사용:', err)
        response = getMockSmileStatusUpdate(photobookId)
      }

      if (response.isSuccess) {
        // 백엔드에서 합성 기능을 구현하지 않으므로 로컬 데이터 사용
        console.log('백엔드에서 합성 기능을 구현하지 않으므로 로컬 데이터 사용');
        setShowFinalResult(true)
        setCurrentFinalPhotoIndex(0)
      }
    } catch (err) {
      console.error('웃음탐지 완료 처리 실패:', err)
    }
  }

  // 최종 완료 버튼 클릭 처리
  const handleFinalComplete = async () => {
    try {
      console.log('최종 완료 처리 시작...');
      
      // 실제 API 우선 시도
      let response
      try {
        response = await archiveAPI.updateSmileStatus(photobookId)
        console.log('웃음탐지 상태 변경 (실제 API):', response)
      } catch (err) {
        console.log('백엔드 연결 실패, 목업 데이터 사용:', err)
        response = {
          httpStatus: "OK",
          isSuccess: true,
          message: "요청에 성공하였습니다.",
          code: 200,
          result: true
        }
        console.log('웃음탐지 상태 변경 (목업):', response)
      }

      if (response.isSuccess) {
        console.log('웃음탐지 상태 변경 완료');
        // 웃음탐지 완료 콜백 호출
        if (onSmileDetectionComplete) {
          onSmileDetectionComplete()
        }
        onClose()
      } else {
        alert(`상태 변경 실패: ${response.message}`)
      }
    } catch (err) {
      console.error('최종 완료 처리 실패:', err)
      alert('상태 변경 중 오류가 발생했습니다.')
    }
  }

  // 모달 닫기
  const handleClose = () => {
    setCurrentMemberIndex(0)
    setSelectedPhotos({})
    setCurrentPage(0)
    setExpandedImage(null)
    setShowFinalResult(false)
    setMergedPhotos({})
    setCurrentFinalPhotoIndex(0)
    setCurrentStep('photo-selection')
    setFrameColor('white')
    setShowEventDate(false)
    setEventDate('')
    setFrameType('solid')
    // 사진 확대 모달 상태 초기화
    setShowPhotoZoom(false)
    setZoomedImageUrl('')
    setZoomedImageAlt('')
    onClose()
  }

  // 최종 결과에서 다음 사진으로 이동
  const nextFinalPhoto = () => {
    if (currentFinalPhotoIndex < members.length - 1) {
      setCurrentFinalPhotoIndex(prev => prev + 1)
    }
  }

  // 최종 결과에서 이전 사진으로 이동
  const prevFinalPhoto = () => {
    if (currentFinalPhotoIndex > 0) {
      setCurrentFinalPhotoIndex(prev => prev - 1)
    }
  }

  // 사진 확대 모달 열기
  const handlePhotoZoom = (imageUrl: string, alt: string) => {
    console.log('사진 확대 모달 열기:', { imageUrl, alt })
    setZoomedImageUrl(imageUrl)
    setZoomedImageAlt(alt)
    setShowPhotoZoom(true)
  }

  // 사진 확대 모달 닫기
  const handlePhotoZoomClose = () => {
    console.log('사진 확대 모달 닫기')
    setShowPhotoZoom(false)
    setZoomedImageUrl('')
    setZoomedImageAlt('')
  }

  // 블러 처리된 프레임 생성
  const createBlurredFrame = async (imageUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        
        if (!ctx) {
          reject(new Error('Canvas context를 가져올 수 없습니다.'))
          return
        }
        
        // 캔버스 크기 설정
        canvas.width = img.width
        canvas.height = img.height
        
        // 블러 효과를 위한 필터 적용
        ctx.filter = 'blur(50px)'
        ctx.drawImage(img, 0, 0)
        
        // 필터 초기화
        ctx.filter = 'none'
        
        try {
          const blurredImageUrl = canvas.toDataURL('image/jpeg', 0.8)
          resolve(blurredImageUrl)
        } catch (error) {
          reject(error)
        }
      }
      
      img.onerror = () => {
        reject(new Error('이미지 로드 실패'))
      }
      
      img.src = imageUrl
    })
  }

  if (!isOpen) return null

    if (showFinalResult) {
    console.log('showFinalResult에서 mergedPhotos:', mergedPhotos);
    console.log('showFinalResult에서 currentFinalPhotoIndex:', currentFinalPhotoIndex);
    
    // mergedPhotos에서 합성된 이미지 또는 개별 이미지들을 가져옴
    console.log('미리보기에서 mergedPhotos 확인:', mergedPhotos);
    const finalPhotoUrls = Object.values(mergedPhotos).map(photoData => {
      console.log('각 photoData 확인:', typeof photoData, photoData?.substring(0, 50));
      
      // 합성된 이미지인지 확인 (data:image로 시작하는지)
      if (typeof photoData === 'string' && photoData.startsWith('data:image')) {
        console.log('합성된 이미지 발견:', photoData.substring(0, 100));
        return photoData; // 합성된 이미지 URL 반환
      }
      
      // JSON 형태의 개별 이미지들인지 확인
      try {
        const parsed = JSON.parse(photoData as string);
        console.log('파싱된 데이터:', parsed);
        return parsed.images; // 선택된 이미지 배열 반환
      } catch (error) {
        console.warn('JSON 파싱 실패:', error);
        return []; // 파싱 실패 시 빈 배열 반환
      }
    });
    
    console.log('finalPhotoUrls:', finalPhotoUrls);
    const currentMemberPhoto = finalPhotoUrls[currentFinalPhotoIndex];
    console.log('currentMemberPhoto:', currentMemberPhoto);

         return (
       <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
         <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[95vh] flex flex-col relative">
          {/* Header */}
          <div className="p-6 border-b border-gray-200 flex-shrink-0">
            <h2 className="text-2xl font-bold text-gray-900 text-center">
               {eventTitle} - 나와 {members[currentFinalPhotoIndex]?.name}의 웃음 모먼트
            </h2>
          </div>

          {/* 네컷사진 표시 */}
          <div className="flex-1 p-4 flex items-center justify-center relative overflow-auto">
            {/* 이전 버튼 */}
            <button
              onClick={prevFinalPhoto}
              disabled={currentFinalPhotoIndex === 0}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-gray-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors z-10"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* 다음 버튼 */}
            <button
              onClick={nextFinalPhoto}
              disabled={currentFinalPhotoIndex === finalPhotoUrls.length - 1}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-gray-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors z-10"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

                         {currentMemberPhoto ? (
               <div className="flex flex-col items-center w-full h-full">
                                  {/* 합성된 이미지인지 개별 이미지들인지 확인 */}
                                     {typeof currentMemberPhoto === 'string' && currentMemberPhoto.startsWith('data:image') ? (
                     // 합성된 이미지 표시 (카드 섹션 없이 그림자 효과만 적용)
                     <div className="max-w-[400px] w-full">
                       <div 
                         className="cursor-pointer hover:scale-105 transition-transform duration-300"
                         onClick={() => handlePhotoZoom(currentMemberPhoto, `합성된 네컷사진 - ${members[currentFinalPhotoIndex]?.name}`)}
                       >
                         <img
                           src={currentMemberPhoto}
                           alt="합성된 네컷사진"
                           className="w-full h-auto object-contain rounded-lg"
                           style={{ maxHeight: '600px' }}
                         />
                       </div>
                     </div>
                   ) : (
                    // 개별 이미지가 없는 경우 (모든 이미지가 합성된 이미지로 처리됨)
                    <div className="max-w-[400px] w-full">
                      <div 
                        className="cursor-pointer hover:scale-105 transition-transform duration-300"
                        onClick={() => handlePhotoZoom(currentMemberPhoto, `합성된 네컷사진 - ${members[currentFinalPhotoIndex]?.name}`)}
                      >
                        <img
                          src={currentMemberPhoto}
                          alt="합성된 네컷사진"
                          className="w-full h-auto object-contain rounded-lg"
                          style={{ maxHeight: '600px' }}
                        />
                     </div>
                   </div>
                 )}
               </div>
             ) : (
              <p className="text-gray-500">선택된 이미지를 불러오는 중...</p>
            )}
          </div>

                     {/* 완료 버튼 (사진 영역 밖에 위치) */}
           <div className="p-4 border-t border-gray-200 flex-shrink-0">
             <div className="flex justify-between items-center">
               <p className="text-base font-semibold text-gray-700">
                 {members[currentFinalPhotoIndex]?.name}의 선택된 이미지들 ({currentFinalPhotoIndex + 1} / {finalPhotoUrls.length})
               </p>
               <button
                 onClick={handleFinalComplete}
                 className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
               >
                 완료
               </button>
             </div>
           </div>

           {/* 사진 확대 모달 */}
           <PhotoZoomModal
             isOpen={showPhotoZoom}
             onClose={handlePhotoZoomClose}
             imageUrl={zoomedImageUrl}
             alt={zoomedImageAlt}
           />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[95vh] flex flex-col relative">
        {/* 헤더 */}
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {currentStep === 'photo-selection' ? '웃음탐지 네컷사진 선택' : '프레임 설정'}
              </h2>
              <p className="text-gray-600 mt-1">
                {currentMember?.name} ({currentMemberIndex + 1}/{members.length})
              </p>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* 메인 콘텐츠 */}
        <div className="flex-1 p-6 overflow-hidden">
          {currentStep === 'photo-selection' ? (
          <div className="flex gap-6 h-full">
            {/* 왼쪽: 사진 선택 영역 (페이지네이션) */}
            <div className="flex-1 flex flex-col">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">사진 선택 ({currentMemberSelected.length}/4)</h3>
              
              {loading ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">사진을 불러오는 중...</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* 사진 그리드 */}
                  <div className="flex-1 bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4 h-full">
                      {getCurrentPagePhotos().map((imageUrl, index) => (
                                                 <div
                           key={index}
                           className="relative aspect-[8/3] bg-white overflow-hidden cursor-pointer group"
                           onClick={() => togglePhotoSelection(imageUrl)}
                         >
                          <img
                            src={imageUrl}
                            alt={`후보 사진 ${currentPage * photosPerPage + index + 1}`}
                            className="w-full h-full object-cover"
                          />
                          
                          {/* 선택 표시 */}
                          {currentMemberSelected.includes(imageUrl) && (
                            <div className="absolute inset-0 bg-purple-600 bg-opacity-30 flex items-center justify-center">
                              <div className="bg-purple-600 text-white rounded-full p-2">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            </div>
                          )}
                          
                          {/* 확대 버튼 */}
                          <button
                            className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation()
                              setExpandedImage(imageUrl)
                            }}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 페이지네이션 */}
                  <div className="flex justify-center items-center mt-4 space-x-4">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                      disabled={currentPage === 0}
                      className="p-2 bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    
                    <span className="text-sm text-gray-600">
                      {currentPage + 1} / {totalPages}
                    </span>
                    
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                      disabled={currentPage === totalPages - 1}
                      className="p-2 bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* 오른쪽: 미리보기 영역 */}
            <div className="w-80 flex-shrink-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">선택된 사진</h3>
              
                                                                                          <div className="bg-white p-4 shadow-lg" style={{ paddingBottom: 'calc(100% * 0.250)' }}>
                  <div className="overflow-hidden">
                    <div className="grid grid-cols-1 gap-1" style={{ gridTemplateRows: 'repeat(4, 1fr)' }}>
                    {Array.from({ length: 4 }).map((_, index) => {
                      const photo = currentMemberSelected[index]
                      return (
                        <div
                          key={photo ? `preview-${index}` : `empty-${index}`}
                          className="relative aspect-[8/3] cursor-pointer"
                          onClick={() => photo && togglePhotoSelection(photo)}
                        >
                          {photo ? (
                            <>
                              <img
                                src={photo}
                                alt={`선택된 사진 ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                              {/* 선택 취소 표시 */}
                              <div className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 hover:opacity-100 transition-opacity">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </div>
                            </>
                          ) : (
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                              <span className="text-gray-400 text-sm">선택된 사진 없음</span>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
          ) : (
            <div className="flex gap-6 h-full">
              {/* 왼쪽: 프레임 설정 */}
              <div className="flex-1 flex flex-col">
                
                <div className="space-y-6">
                  {/* 프레임 타입 선택 */}
                  <div>
                    <h4 className="text-md font-medium text-gray-700 mb-3">프레임 타입</h4>
                    <div className="flex gap-4">
                      <button
                        onClick={() => setFrameType('solid')}
                        className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
                          frameType === 'solid'
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="bg-gray-200 w-full h-8 rounded mb-2 flex items-center justify-center">
                          <span className="text-xs text-gray-600">단색</span>
                        </div>
                        <span className="text-sm font-medium">단색 프레임</span>
                      </button>
                      
                      <button
                        onClick={() => setFrameType('special')}
                        className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
                          frameType === 'special'
                            ? 'border-purple-600 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="bg-gradient-to-br from-blue-200 to-purple-200 w-full h-8 rounded mb-2 flex items-center justify-center">
                          <span className="text-xs text-gray-600">스페셜</span>
                        </div>
                        <span className="text-sm font-medium">스페셜 프레임</span>
                      </button>
                    </div>
                  </div>

                  {/* 스페셜 프레임 타입 선택 */}
                  {frameType === 'special' && (
                    <div>
                      <h4 className="text-md font-medium text-gray-700 mb-3">스페셜 프레임 종류</h4>
                      <div className="flex gap-4">
                        <button
                          onClick={() => setSpecialFrameType('blur')}
                          className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
                            specialFrameType === 'blur'
                              ? 'border-purple-600 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="w-full h-8 rounded mb-2 overflow-hidden relative">
                            {(eventImageUrl || currentMemberSelected[0]) ? (
                              <img
                                src={eventImageUrl || currentMemberSelected[0]}
                                alt="블러 프레임 예시"
                                className="w-full h-full object-cover"
                                style={{ filter: 'blur(8px)' }}
                                crossOrigin="anonymous"
                              />
                            ) : (
                              <div className="bg-gradient-to-br from-blue-200 to-purple-200 w-full h-full flex items-center justify-center">
                                <span className="text-xs text-gray-600">블러</span>
                              </div>
                            )}
                          </div>
                          <span className="text-sm font-medium">블러 프레임</span>
                        </button>
                        
                        <button
                          onClick={() => setSpecialFrameType('gradient')}
                          className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
                            specialFrameType === 'gradient'
                              ? 'border-purple-600 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div 
                            className="w-full h-8 rounded mb-2 flex items-center justify-center"
                            style={{
                              background: `linear-gradient(135deg, ${gradientColor1}, ${gradientColor2})`
                            }}
                          >
                            <span className="text-xs text-white">그라데이션</span>
                          </div>
                          <span className="text-sm font-medium">그라데이션 프레임</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 그라데이션 색상 선택 */}
                  {frameType === 'special' && specialFrameType === 'gradient' && (
                    <div>
                      <h4 className="text-md font-medium text-gray-700 mb-3">그라데이션 색상</h4>
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <label className="block text-sm text-gray-600 mb-2">첫 번째 색상</label>
                          <input
                            type="color"
                            value={gradientColor1}
                            onChange={(e) => setGradientColor1(e.target.value)}
                            className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm text-gray-600 mb-2">두 번째 색상</label>
                          <input
                            type="color"
                            value={gradientColor2}
                            onChange={(e) => setGradientColor2(e.target.value)}
                            className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 프레임 색상 선택 (단색 프레임일 때만 표시) */}
                  {frameType === 'solid' && (
                    <div>
                      <h4 className="text-md font-medium text-gray-700 mb-3">프레임 색상</h4>
                      <div className="flex gap-4">
                        <button
                          onClick={() => setFrameColor('white')}
                          className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
                            frameColor === 'white'
                              ? 'border-purple-600 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="bg-white border border-gray-300 w-full h-8 rounded mb-2"></div>
                          <span className="text-sm font-medium">흰색</span>
                        </button>
                        
                        <button
                          onClick={() => setFrameColor('black')}
                          className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
                            frameColor === 'black'
                              ? 'border-purple-600 bg-purple-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="bg-gray-800 border border-gray-600 w-full h-8 rounded mb-2"></div>
                          <span className="text-sm font-medium">검은색</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 행사일 인쇄 여부 */}
                  <div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="showEventDate"
                        checked={showEventDate}
                        onChange={(e) => setShowEventDate(e.target.checked)}
                        className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                      />
                      <label htmlFor="showEventDate" className="text-sm text-gray-700">
                        날짜 추가
                      </label>
                    </div>
                    
                    {/* 스페셜 프레임에서 날짜 색상 선택 */}
                    {showEventDate && frameType === 'special' && (
                      <div className="mt-4">
                        <div className="flex gap-3">
                          <button
                            onClick={() => setSpecialFrameDateColor('white')}
                            className={`flex-1 p-3 border-2 rounded-lg transition-colors ${
                              specialFrameDateColor === 'white'
                                ? 'border-purple-600 bg-purple-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="bg-white border border-gray-300 w-full h-6 rounded mb-1"></div>
                            <span className="text-xs font-medium">흰색</span>
                          </button>
                          
                          <button
                            onClick={() => setSpecialFrameDateColor('black')}
                            className={`flex-1 p-3 border-2 rounded-lg transition-colors ${
                              specialFrameDateColor === 'black'
                                ? 'border-purple-600 bg-purple-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="bg-gray-800 border border-gray-600 w-full h-6 rounded mb-1"></div>
                            <span className="text-xs font-medium">검은색</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 오른쪽: 미리보기 */}
              <div className="w-80 flex-shrink-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">미리보기</h3>
                
                <div className="p-4 shadow-lg relative" style={{ 
                  paddingBottom: 'calc(100% * 0.250)', 
                  backgroundColor: frameType === 'solid' ? frameColor : 'transparent'
                }}>
                  {/* 블러 프레임 배경 (이벤트 이미지 또는 첫 번째 사진 사용) */}
                  {frameType === 'special' && specialFrameType === 'blur' && (eventImageUrl || currentMemberSelected[0]) && (
                    <div 
                      className="absolute inset-0"
                      style={{
                        overflow: 'hidden'
                      }}
                    >
                      <div
                        style={{
                          backgroundImage: `url(${eventImageUrl || currentMemberSelected[0]})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          filter: 'blur(25px)',
                          width: '100%',
                          height: '100%',
                          transform: 'scale(1.1)' // 블러 효과가 경계를 넘어가지 않도록 약간 확대
                        }}
                      />
                    </div>
                  )}

                  {/* 그라데이션 프레임 배경 */}
                  {frameType === 'special' && specialFrameType === 'gradient' && (
                    <div 
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(135deg, ${gradientColor1}, ${gradientColor2})`
                      }}
                    />
                  )}
                  
                  <div 
                    className="overflow-hidden relative"
                    style={{ zIndex: 1 }}
                  >
                    <div className="grid grid-cols-1 gap-1" style={{ gridTemplateRows: 'repeat(4, 1fr)' }}>
                      {Array.from({ length: 4 }).map((_, index) => {
                        const photo = currentMemberSelected[index]
                        return (
                          <div
                            key={photo ? `preview-${index}` : `empty-${index}`}
                            className="relative aspect-[8/3]"
                          >
                            {photo ? (
                              <img
                                src={photo}
                                alt={`선택된 사진 ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                <span className="text-gray-400 text-sm">선택된 사진 없음</span>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  
                  {/* 행사일 표시 (미리보기 프레임 우측 하단) */}
                  {showEventDate && eventDate && (
                    <div className="absolute bottom-2 right-2">
                      <span 
                        className="text-xs font-medium"
                        style={{
                          color: frameType === 'solid' 
                            ? (frameColor === 'white' ? '#000000' : '#ffffff')
                            : frameType === 'special'
                            ? (specialFrameDateColor === 'white' ? '#ffffff' : '#000000')
                            : '#000000'
                        }}
                      >
                        {eventDate}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 하단 버튼 */}
        <div className="p-6 border-t border-gray-200 flex-shrink-0">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {currentStep === 'photo-selection' ? (
                currentMemberSelected.length === 4 ? (
                <span className="text-green-600">✓ 4장 모두 선택되었습니다</span>
              ) : (
                <span>4장을 선택해주세요 ({currentMemberSelected.length}/4)</span>
                )
              ) : (
                <span>프레임 설정을 완료해주세요</span>
              )}
            </div>
            
            <div className="flex space-x-3">
              {currentStep === 'photo-selection' ? (
                <>
              <button
                onClick={handleClose}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                취소
              </button>
                  <button
                    onClick={() => setCurrentStep('frame-selection')}
                    disabled={currentMemberSelected.length !== 4}
                    className="px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    다음
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setCurrentStep('photo-selection')}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    이전
                  </button>
              <button
                onClick={handleSave}
                    disabled={isSaving}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSaving ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    저장 중...
                  </div>
                ) : currentMemberIndex === members.length - 1 ? (
                  '선택 완료'
                ) : (
                  '저장 후 다음'
                )}
              </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 확대된 이미지 모달 */}
      {expandedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl max-h-full">
            <img
              src={expandedImage}
              alt="확대된 이미지"
              className="max-w-full max-h-full object-contain"
            />
            <button
              onClick={() => setExpandedImage(null)}
              className="absolute top-4 right-4 bg-black bg-opacity-50 text-white rounded-full p-2 hover:bg-opacity-70 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default SmileDetectionModal 