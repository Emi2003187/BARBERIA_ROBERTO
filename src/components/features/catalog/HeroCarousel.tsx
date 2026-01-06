import React, { useRef, useEffect, useState } from 'react';

interface CarouselImage {
  src: string;
  alt: string;
}

interface HeroCarouselProps {
  images: CarouselImage[];
  autoPlay?: boolean;
  speed?: number;
}

const HeroCarousel: React.FC<HeroCarouselProps> = ({ 
  images, 
  autoPlay = true, 
  speed = 1 
}) => {
  const carouselTrackRef = useRef<HTMLDivElement>(null);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, position: 0 });
  const [dragVelocity, setDragVelocity] = useState(0);
  const [lastDragX, setLastDragX] = useState(0);
  const [dragMomentum, setDragMomentum] = useState(false);
  const animationRef = useRef<number>();
  const [renderedImages, setRenderedImages] = useState<Array<{
    data: CarouselImage;
    position: number;
    originalIndex: number;
  }>>([]);

  // Initialize carousel images
  useEffect(() => {
    const imageWidth = window.innerWidth <= 768 ? 230 : 350;
    const screenWidth = window.innerWidth;
    const neededImages = Math.ceil(screenWidth / imageWidth) + 4;
    
    const initialImages = [];
    for (let i = 0; i < neededImages; i++) {
      const originalIndex = i % images.length;
      initialImages.push({
        data: images[originalIndex],
        position: i * imageWidth,
        originalIndex
      });
    }
    
    setRenderedImages(initialImages);
  }, [images]);

  // Animation loop
  useEffect(() => {
    if (!autoPlay) return;

    const animate = () => {
      if (!isPaused && !isDragging && !dragMomentum) {
        setCurrentPosition(prev => prev + speed);
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPaused, isDragging, dragMomentum, speed, autoPlay]);

  // Update image positions
  useEffect(() => {
    const imageWidth = window.innerWidth <= 768 ? 230 : 350;
    
    setRenderedImages(prevImages => {
      const updatedImages = [...prevImages];
      
      // Check for images that need to be moved to the right
      const offScreenImages = updatedImages.filter(img => {
        const position = img.position - currentPosition;
        return position < -imageWidth;
      });

      offScreenImages.forEach(img => {
        const maxPosition = Math.max(...updatedImages.map(i => i.position));
        const rightmostImage = updatedImages.find(i => i.position === maxPosition);
        
        img.position = maxPosition + imageWidth;
        img.originalIndex = rightmostImage ? (rightmostImage.originalIndex + 1) % images.length : 0;
        img.data = images[img.originalIndex];
      });

      return updatedImages;
    });
  }, [currentPosition, images]);

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX, position: currentPosition });
    setLastDragX(e.clientX);
    setDragVelocity(0);
    setDragMomentum(false);
    setIsPaused(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - dragStart.x;
    setDragVelocity(e.clientX - lastDragX);
    setLastDragX(e.clientX);
    setCurrentPosition(dragStart.position - deltaX);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    if (Math.abs(dragVelocity) > 2) {
      setDragMomentum(true);
      applyMomentum();
    } else {
      setIsPaused(false);
    }
  };

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.touches[0].clientX, position: currentPosition });
    setLastDragX(e.touches[0].clientX);
    setDragVelocity(0);
    setDragMomentum(false);
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    
    e.preventDefault();
    const deltaX = e.touches[0].clientX - dragStart.x;
    setDragVelocity(e.touches[0].clientX - lastDragX);
    setLastDragX(e.touches[0].clientX);
    setCurrentPosition(dragStart.position - deltaX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    if (!isDragging) return;
    
    setIsDragging(false);
    
    if (Math.abs(dragVelocity) > 2) {
      setDragMomentum(true);
      applyMomentum();
    } else {
      setIsPaused(false);
    }
  };

  // Apply momentum
  const applyMomentum = () => {
    let velocity = dragVelocity;
    
    const momentum = () => {
      if (!dragMomentum) return;
      
      setCurrentPosition(prev => prev - velocity);
      velocity *= 0.95; // Friction
      
      if (Math.abs(velocity) < 0.5) {
        setDragMomentum(false);
        setIsPaused(false);
      } else {
        requestAnimationFrame(momentum);
      }
    };
    
    requestAnimationFrame(momentum);
  };

  // Global mouse events
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        e.preventDefault();
        const deltaX = e.clientX - dragStart.x;
        setDragVelocity(e.clientX - lastDragX);
        setLastDragX(e.clientX);
        setCurrentPosition(dragStart.position - deltaX);
      }
    };

    const handleGlobalMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        
        if (Math.abs(dragVelocity) > 2) {
          setDragMomentum(true);
          applyMomentum();
        } else {
          setIsPaused(false);
        }
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, dragStart, lastDragX, dragVelocity]);

  const handleMouseEnter = () => {
    setIsPaused(true);
  };

  const handleMouseLeave = () => {
    if (!isDragging) {
      setIsPaused(false);
    }
  };

  return (
    <div className="hero-carousel">
      <div 
        className="carousel-track"
        ref={carouselTrackRef}
        style={{
          cursor: isDragging ? 'grabbing' : 'grab'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onContextMenu={(e) => e.preventDefault()}
      >
        {renderedImages.map((img, index) => {
          const position = img.position - currentPosition;
          return (
            <div 
              key={`${img.originalIndex}-${index}`}
              className="slide-image"
              style={{
                transform: `translateX(${position}px)`,
                position: 'absolute',
                left: 0
              }}
            >
              <img 
                src={img.data.src} 
                alt={img.data.alt} 
                className="carousel-image"
                draggable={false}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HeroCarousel;