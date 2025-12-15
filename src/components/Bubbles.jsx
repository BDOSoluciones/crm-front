import { useEffect, useRef } from 'react';

const Bubbles = () => {
  const bubblesContainerRef = useRef();
  const bubblesRef = useRef([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const animationRef = useRef();

  useEffect(() => {
    const bubblesContainer = bubblesContainerRef.current;
    const bubbles = [];
    const mouse = mouseRef.current;

    // Configuración de burbujas
    const BUBBLE_COUNT = 15;
    const MOUSE_RADIUS = 120;
    const REPEL_FORCE = 0.03;

    // Crear burbujas
    for (let i = 0; i < BUBBLE_COUNT; i++) {

      const size = window.innerWidth < 768 
        ? 30 + Math.random() * 50   // móviles
        : 80 + Math.random() * 150; // desktop
      
      const bubble = document.createElement('div');
      
      bubble.className = 'bubble';
      bubble.style.width = `${size}px`;
      bubble.style.height = `${size}px`;
      
      const opacity = 0.3 + Math.random() * 0.3;
      bubble.style.background = `linear-gradient(135deg, 
          rgba(123, 31, 143, ${opacity}) 0%, 
          rgba(83, 31, 163, ${opacity}) 100%)`;
      
      const x = Math.random() * (window.innerWidth - size);
      const y = Math.random() * (window.innerHeight - size);
      
      bubble.style.left = `${x}px`;
      bubble.style.top = `${y}px`;

      bubblesContainer.appendChild(bubble);

      bubbles.push({
        element: bubble,
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        size: size
      });
    }

    bubblesRef.current = bubbles;

    // Seguir posición del mouse
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    document.addEventListener('mousemove', handleMouseMove);

    // Animación de burbujas
    function animateBubbles() {
      bubblesRef.current.forEach(bubble => {
        // Movimiento libre
        bubble.x += bubble.vx;
        bubble.y += bubble.vy;

        // Rebote en bordes
        if (bubble.x <= 0 || bubble.x >= window.innerWidth - bubble.size) {
          bubble.vx *= -1;
          bubble.x = Math.max(0, Math.min(bubble.x, window.innerWidth - bubble.size));
        }
        if (bubble.y <= 0 || bubble.y >= window.innerHeight - bubble.size) {
          bubble.vy *= -1;
          bubble.y = Math.max(0, Math.min(bubble.y, window.innerHeight - bubble.size));
        }

        // Interacción con el mouse
        const dx = mouse.x - (bubble.x + bubble.size / 2);
        const dy = mouse.y - (bubble.y + bubble.size / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < MOUSE_RADIUS) {
          const force = (MOUSE_RADIUS - distance) / MOUSE_RADIUS;
          const angle = Math.atan2(dy, dx);
          
          bubble.vx -= Math.cos(angle) * force * REPEL_FORCE;
          bubble.vy -= Math.sin(angle) * force * REPEL_FORCE;
        }

        // Aplicar posición
        bubble.element.style.left = `${bubble.x}px`;
        bubble.element.style.top = `${bubble.y}px`;
      });

      animationRef.current = requestAnimationFrame(animateBubbles);
    }

    animateBubbles();

    // Cleanup
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationRef.current);
      // Limpiar burbujas
      bubblesRef.current.forEach(bubble => {
        if (bubble.element.parentNode) {
          bubble.element.parentNode.removeChild(bubble.element);
        }
      });
    };
  }, []);

  return <div className="bubbles-container" ref={bubblesContainerRef} />;
};

export default Bubbles;