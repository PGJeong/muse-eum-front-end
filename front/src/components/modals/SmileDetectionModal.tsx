import React, { useState, useEffect } from 'react'
import { archiveAPI } from '../../api/archive'
import { saveMergedPhoto, getAllMergedPhotos } from '../../utils/smileLocalStore'
import { getMockSmileCandidates, getMockSmileSelection, getMockSmileStatusUpdate } from '../../mocks/photobookMockData'
import type { Member, SmileCandidatesResponse } from '../../types/photobook'

interface SmileDetectionModalProps {
  isOpen: boolean
  onClose: () => void
  photobookId: string
  members: Member[]
  eventTitle: string
  artistUuid?: string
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
  artistUuid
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
  const POLAROID_FRAME_PATH = '/images/polaroid_frame.png'; // 실제 파일명으로 수정



  // Base64를 통한 이미지 합성 (CORS 우회)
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

      // 네컷사진 프레임 디자인을 위한 캔버스 크기 설정
      const firstImg = img1 || img2 || img3 || img4;
      const baseWidth = firstImg ? firstImg.width : 800;
      const baseHeight = firstImg ? firstImg.height : 600;
      
      // 프레임 두께 설정
      const frameThickness = Math.max(20, baseWidth * 0.05); // 최소 20px, 너비의 3%
      const bottomFrameHeight = baseHeight * 0.6; // 하단 프레임: 사진 높이의 50%
      
      // 전체 캔버스 크기 (프레임 포함)
      const canvasWidth = baseWidth + (frameThickness * 2); // 좌우 프레임
      const canvasHeight = (baseHeight * 4) + frameThickness + bottomFrameHeight; // 4장 사진 + 상단 프레임 + 하단 프레임
      
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      
      console.log('네컷사진 프레임 캔버스 크기:', canvasWidth, 'x', canvasHeight);

      // 배경을 흰색으로 채움
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 프레임 그리기 (회색 테두리)
      ctx.fillStyle = '#ffffff'; // 흰색
      ctx.fillRect(0, 0, canvasWidth, frameThickness); // 상단 프레임
      ctx.fillRect(0, 0, frameThickness, canvasHeight); // 좌측 프레임
      ctx.fillRect(canvasWidth - frameThickness, 0, frameThickness, canvasHeight); // 우측 프레임
      ctx.fillRect(0, canvasHeight - bottomFrameHeight, canvasWidth, bottomFrameHeight); // 하단 프레임
      
      console.log('프레임 그리기 완료');

      // 4장의 이미지를 프레임 안에 세로로 배치
      const imageAreaWidth = baseWidth;
      const imageAreaHeight = baseHeight;
      const images = [img1, img2, img3, img4];
      
      let loadedCount = 0;
      images.forEach((img, index) => {
        if (img) {
          // 이미지 위치 계산 (프레임 내부)
          const x = frameThickness; // 좌측 프레임 너비만큼 오프셋
          const y = frameThickness + (index * imageAreaHeight); // 상단 프레임 + 이전 이미지들 높이
          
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
          console.log(`이미지 ${index + 1} 프레임 내부에 그리기 완료`);
        } else {
          console.warn(`이미지 ${index + 1} 없음, 흰색 배경으로 처리`);
        }
      });
      
      // 사진과 사진 사이 구분선 그리기
      ctx.strokeStyle = '#ffffff'; // 하얀색
      ctx.lineWidth = 20;
      for (let i = 1; i < 4; i++) {
        const lineY = frameThickness + (i * imageAreaHeight);
        ctx.beginPath();
        ctx.moveTo(frameThickness, lineY);
        ctx.lineTo(canvasWidth - frameThickness, lineY);
        ctx.stroke();
      }
      console.log('구분선 그리기 완료');
      
      console.log(`총 ${loadedCount}/4 이미지 합성 완료`);

      // Canvas를 data URL로 변환
      return canvas.toDataURL('image/jpeg', 0.8);
    } catch (error) {
      console.error('이미지 합성 중 오류 발생:', error);
      throw error;
    }
  };









  // 4장의 사진을 세로로 이어붙이고 폴라로이드 프레임을 추가하여 1장의 이미지로 생성
  const createMergedPhoto = async (imageUrls: string[]): Promise<string> => {
    if (imageUrls.length !== 4) {
      console.error('4장의 이미지가 필요합니다.');
      return ''; // 또는 에러 처리
    }

    // Canvas 생성
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      console.error('Canvas context를 가져올 수 없습니다.');
      return '';
    }

    // 이미지 로드 (CORS 에러 처리 개선)
    const loadImage = (src: string): Promise<HTMLImageElement> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        
        // CORS 설정 시도
        img.crossOrigin = 'anonymous';
        
        img.onload = () => resolve(img);
        img.onerror = (error) => {
          console.warn(`이미지 로드 실패 (CORS 가능성): ${src}`, error);
          
          // CORS 에러인 경우 crossOrigin을 제거하고 재시도
          if (img.crossOrigin) {
            const retryImg = new Image();
            retryImg.onload = () => resolve(retryImg);
            retryImg.onerror = () => {
              // 두 번째 시도도 실패하면 프록시 시도 (개발환경에서만, crossOrigin 유지)
              if (import.meta.env.DEV) {
                console.warn('두 번째 시도도 실패, 프록시 시도');
                const proxyImg = new Image();
                proxyImg.crossOrigin = 'anonymous';
                proxyImg.onload = () => resolve(proxyImg);
                proxyImg.onerror = () => reject(new Error(`프록시 이미지 로드 실패: ${src}`));
                proxyImg.src = `https://cors-anywhere.herokuapp.com/${src}`;
              } else {
                reject(new Error(`이미지 로드 실패: ${src}`));
              }
            };
            retryImg.src = src;
          } else {
            reject(new Error(`이미지 로드 실패: ${src}`));
          }
        };
        
        img.src = src;
      });
    };

    try {
      // 먼저 4장의 사진을 로드 (개별적으로 처리하여 일부 실패해도 계속 진행)
      const imagePromises = imageUrls.map(async (url, index) => {
        try {
          return await loadImage(url);
        } catch (error) {
          console.warn(`이미지 ${index + 1} 로드 실패:`, url, error);
          // 실패한 이미지는 기본 이미지로 대체
          return null;
        }
      });
      
      const loadedImages = await Promise.all(imagePromises);
      const [img1, img2, img3, img4] = loadedImages;
      
      // 모든 이미지가 로드 실패한 경우
      if (!img1 && !img2 && !img3 && !img4) {
        throw new Error('모든 이미지 로드 실패');
      }

      // 프레임 이미지 로드 시도 (실패해도 계속 진행)
      let frameImg: HTMLImageElement | null = null;
      try {
        frameImg = await loadImage(POLAROID_FRAME_PATH);
        console.log('프레임 이미지 로드 성공');
      } catch (frameError) {
        console.warn('프레임 이미지 로드 실패, 프레임 없이 진행:', frameError);
      }

      // 캔버스 크기 설정
      let canvasWidth: number;
      let canvasHeight: number;
      
      if (frameImg) {
        // 프레임이 있으면 프레임 크기 사용
        canvasWidth = frameImg.width;
        canvasHeight = frameImg.height;
      } else {
        // 프레임이 없으면 4장의 사진을 세로로 이어붙인 크기 계산
        const firstImg = img1 || img2 || img3 || img4;
        if (firstImg) {
        canvasWidth = firstImg.width;
        canvasHeight = firstImg.height * 4; // 4장 세로 배치
        } else {
          // 기본 크기 설정
          canvasWidth = 800;
          canvasHeight = 1200;
        }
      }

      canvas.width = canvasWidth;
      canvas.height = canvasHeight;

      // 배경을 흰색으로 채움
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 프레임 이미지가 있으면 그리기
      if (frameImg) {
        ctx.drawImage(frameImg, 0, 0, canvasWidth, canvasHeight);
      }

      // 사진 배치 영역 계산
      let photoAreaWidth: number;
      let singlePhotoHeight: number;
      
      if (frameImg) {
        // 프레임이 있으면 프레임 내부 영역 계산
        const framePaddingTop = canvasWidth * 0.08; // 상단 여백 (예시)
        const framePaddingLeft = canvasWidth * 0.08; // 좌측 여백 (예시)
        const framePaddingRight = canvasWidth * 0.08; // 우측 여백 (예시)
        photoAreaWidth = canvasWidth - framePaddingLeft - framePaddingRight;
        
        // 사진 1개당 높이 (하단 여백을 고려하여 계산)
        const totalPhotoAreaHeight = canvasHeight - framePaddingTop - (photoAreaWidth / (8/3)) * 0.5;
        singlePhotoHeight = totalPhotoAreaHeight / 4;
      } else {
        // 프레임이 없으면 전체 캔버스 사용
        photoAreaWidth = canvasWidth;
        singlePhotoHeight = canvasHeight / 4;
      }


      // 4장의 사진을 세로로 이어붙여 그리기
      const drawPhoto = (img: HTMLImageElement, yOffset: number) => {
        const aspectRatio = img.width / img.height;
        let drawWidth = photoAreaWidth;
        let drawHeight = drawWidth / aspectRatio;

        // 만약 계산된 높이가 singlePhotoHeight를 초과하면, 높이에 맞춰 너비 조정
        if (drawHeight > singlePhotoHeight) {
          drawHeight = singlePhotoHeight;
          drawWidth = drawHeight * aspectRatio;
        }

        // 중앙 정렬
        let x: number;
        let y: number;
        
        if (frameImg) {
          // 프레임이 있으면 프레임 내부에 배치
          const framePaddingTop = canvasWidth * 0.08;
          const framePaddingLeft = canvasWidth * 0.08;
          x = framePaddingLeft + (photoAreaWidth - drawWidth) / 2;
          y = framePaddingTop + yOffset + (singlePhotoHeight - drawHeight) / 2;
        } else {
          // 프레임이 없으면 전체 캔버스에 배치
          x = (photoAreaWidth - drawWidth) / 2;
          y = yOffset + (singlePhotoHeight - drawHeight) / 2;
        }

        ctx.drawImage(img, x, y, drawWidth, drawHeight);
      };

      if (img1) drawPhoto(img1, singlePhotoHeight * 0);
      if (img2) drawPhoto(img2, singlePhotoHeight * 1);
      if (img3) drawPhoto(img3, singlePhotoHeight * 2);
      if (img4) drawPhoto(img4, singlePhotoHeight * 3);

      // Canvas 내용을 이미지 URL로 반환
      return canvas.toDataURL('image/png'); // PNG 형식으로 저장
    } catch (error) {
      console.error('이미지 합성 중 오류 발생:', error);
      return '';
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
          response = await archiveAPI.saveSmileSelection(photobookId, requestData)
          console.log('웃음탐지 선택 저장 (실제 API):', response)
        } catch (err) {
          console.log('백엔드 연결 실패, 목업 데이터 사용:', err)
          response = getMockSmileSelection(photobookId, [mergedImageUrl], currentMember.id)
          console.log('웃음탐지 선택 저장 (목업):', response)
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

  // 모달 닫기
  const handleClose = () => {
    setCurrentMemberIndex(0)
    setSelectedPhotos({})
    setCurrentPage(0)
    setExpandedImage(null)
    setShowFinalResult(false)
    setMergedPhotos({})
    setCurrentFinalPhotoIndex(0)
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
        <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[95vh] flex flex-col relative">
          {/* Header */}
          <div className="p-6 border-b border-gray-200 flex-shrink-0">
            <h2 className="text-2xl font-bold text-gray-900 text-center">
              {eventTitle} - 나와 아티스트의 웃음 모먼트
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
                  // 합성된 이미지 표시
                  <div className="bg-white p-3 shadow-lg max-w-[280px] w-full rounded-lg">
                    <img
                      src={currentMemberPhoto}
                      alt="합성된 네컷사진"
                      className="w-full h-auto object-contain"
                      style={{ maxHeight: '400px' }}
                    />
                  </div>
                ) : (
                  // 개별 이미지들 표시 (선택 중 미리보기와 동일한 프레임, 크기 조정)
                  <div className="bg-white border-2 border-gray-200 p-4 max-w-[320px] w-full" style={{ paddingBottom: 'calc(100% * 0.250)', maxHeight: '500px' }}>
                    <div className="bg-gray-100 overflow-hidden h-full">
                      <div className="grid grid-cols-1 gap-1 h-full" style={{ gridTemplateRows: 'repeat(4, 1fr)' }}>
                        {Array.from({ length: 4 }).map((_, index) => {
                          const imageUrl = currentMemberPhoto[index];
                          return (
                            <div
                              key={index}
                              className="relative aspect-[8/3]"
                            >
                              {imageUrl ? (
                                <img
                                  src={imageUrl}
                                  alt={`선택된 이미지 ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                  <span className="text-gray-400 text-sm">이미지 없음</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
                <p className="mt-3 text-base font-semibold text-gray-700 text-center">
                  {members[currentFinalPhotoIndex]?.name}의 선택된 이미지들 ({currentFinalPhotoIndex + 1} / {finalPhotoUrls.length})
                </p>
              </div>
            ) : (
              <p className="text-gray-500">선택된 이미지를 불러오는 중...</p>
            )}
          </div>

          {/* 완료 버튼 (사진 영역 밖에 위치) */}
          <div className="p-4 border-t border-gray-200 flex-shrink-0">
            <div className="flex justify-end">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
              >
                완료
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[90vh] flex flex-col">
        {/* 헤더 */}
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">웃음탐지 네컷사진 선택</h2>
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
              
                                             <div className="bg-white border-2 border-gray-200 p-4" style={{ paddingBottom: 'calc(100% * 0.250)' }}>
                 <div className="bg-gray-100 overflow-hidden">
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
        </div>

        {/* 하단 버튼 */}
        <div className="p-6 border-t border-gray-200 flex-shrink-0">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {currentMemberSelected.length === 4 ? (
                <span className="text-green-600">✓ 4장 모두 선택되었습니다</span>
              ) : (
                <span>4장을 선택해주세요 ({currentMemberSelected.length}/4)</span>
              )}
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={handleClose}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                취소
              </button>
              <button
                onClick={handleSave}
                disabled={currentMemberSelected.length !== 4 || isSaving}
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