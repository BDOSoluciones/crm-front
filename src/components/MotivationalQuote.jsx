import { useState, useEffect } from 'react';

const MotivationalQuote = () => {
  const [currentQuote, setCurrentQuote] = useState({ quote: '', author: '' });

  const motivationalQuotes = [
{
                quote: "En un mercado de gran actividad, no destacarse es lo mismo que ser invisible",
                author: "Seth Godin"
            },
            {
                quote: "Sé quien eres y di lo que sientes, porque a los que les importa no importan, y a los que importan no les importa.",
                author: "Bernard M. Baruch"
            },
            {
                quote: "El pesimista se queja del viento, el optimista espera que cambie, el realista ajusta las velas",
                author: "William George Ward"
            },
            {
                quote: "Cada cliente satisfecho es una historia de éxito escrita por tu esfuerzo.",
                author: "Anónimo"
            },
            {
                quote: "La confianza en tí mismo es el primer secreto del éxito.",
                author: "Ralph Waldo Emerson"
            },
            {
                quote: "Cada 'no' te acerca más a un 'sí'. No te desanimes por el rechazo, sigue adelante con determinación.",
                author: "Jack Canfield"
            },
            {
                quote: "La diferencia entre lo ordinario y lo extraordinario es ese pequeño extra.",
                author: "Jimmy Johnson"
            },
            {
                quote: "Si crees que puedes, ya estás a medio camino.",
                author: "Theodore Roosevelt"
            },
            {
                quote: "No existe ninguna poción mágica que te haga un vendedor más rápido y eficiente, a menos que tu poción sea el trabajo duro.",
                author: "Jeffrey Gitomer"
            },
            {
                quote: "Da siempre lo mejor de ti. Lo que plantes ahora, lo cosecharás más tarde.",
                author: "Og Mandino"
            },
            {
                quote: "He fallado una y otra vez y es por ello que he tenido éxito.",
                author: "Michael Jordan"
            },
            {
                quote: "Nunca negocies el precio, negocia el valor que recibirá el cliente.",
                author: "Mark Hunter"
            },
            {
                quote: "No hay nada malo en una empresa pequeña. Puedes hacer grandes cosas con un equipo pequeño.",
                author: "Jason Fried"
            },
            {
                quote: "Entrega siempre más de lo que se espera de ti.",
                author: "Larry Page"
            },
            {
                quote: "Por cada venta que pierdas por ser demasiado entusiasta, perderás un centenar por no ser lo suficientemente entusiasta.",
                author: "Zig Ziglar"
            },
            {
                quote: "La justicia es la constante y perpetua voluntad de dar a cada uno lo suyo",
                author: "Ulpiano"
            },
            {
                quote: "La palabra es tu arma, la ley tu escudo, la justicia tu bandera",
                author: "Anónimo"
            },
            {
                quote: "Un abogado sin libros sería como un trabajador sin herramientas",
                author: "Thomas Jefferson"
            },
            {
                quote: "La paciencia y la perseverance son virtudes del buen litigante",
                author: "Anónimo"
            },
            {
                quote: "Hoy es una nueva oportunidad para superar tus récords de ayer",
                author: "Anónimo"
            },
            {
                quote: "La diferencia entre lo imposible y lo posible está en la determinación de una persona.",
                author: "Tommy Lasorda"
            },
            {
                quote: "Lo que hoy te parece un sacrificio, Mañana terminara siendo el mayor logro de tu vida, no te desesperes",
                author: "Anónimo"
            }
  ];

  useEffect(() => {
    const showRandomQuote = () => {
      const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
      const randomQuote = motivationalQuotes[randomIndex];
      setCurrentQuote(randomQuote);
    };

    showRandomQuote();
    
    const interval = setInterval(showRandomQuote, 60000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="motivational-panel">
      <div className="motivational-quote">"{currentQuote.quote}"</div>
      <div className="quote-author">{currentQuote.author}</div>
    </div>
  );
};

export default MotivationalQuote;