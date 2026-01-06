import React from 'react';
import '../../../styles/features/help.css';

interface FAQItem {
  question: string;
  answer: string;
}

const Help: React.FC = () => {
  const generalFAQs: FAQItem[] = [
    {
      question: "¿Qué es Lorem Ipsum?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur vulputate, lectus at placerat consequat, nisl urna fermentum justo, et tincidunt ligula ipsum vel arcu."
    },
    {
      question: "¿Cómo funciona este sistema de reservas?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer euismod, odio eget lacinia dictum, mi sapien facilibus urna, non maximus justo quam a sapien."
    },
    {
      question: "¿Puedo cambiar mi cita una vez reservada?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus pharetra, arcu sit amet commodo gravida, nunc lorem fermentum nibh, nec posuere mi sapien sit amet libero."
    },
    {
      question: "¿Dónde encuentro más información sobre privacidad?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean lacinia, sapien eu pulvinar dictum, tortor erat tincidunt mauris, vel fermentum mi erat ac nisl."
    },
    {
      question: "¿Cómo puedo contactar con soporte técnico?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."
    },
    {
      question: "¿Hay límites en el número de reservas por usuario?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin eget tortor risus. Curabitur non nulla sit amet nisl tempus convallis quis ac lectus."
    },
    {
      question: "¿Puedo recibir notificaciones por correo?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas faucibus mollis interdum. Cras mattis consectetur purus sit amet fermentum."
    },
    {
      question: "¿Cómo elimino mi cuenta?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam id dolor id nibh ultricies vehicula ut id elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet."
    },
    {
      question: "¿Se pueden editar las notificaciones programadas?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum id ligula porta felis euismod semper. Donec id elit non mi porta gravida at eget metus."
    },
    {
      question: "¿Cómo reporto un problema de facturación?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean eu leo quam. Pellentesque ornare sem lacinia quam venenatis vestibulum."
    }
  ];

  const billingFAQs: FAQItem[] = [
    {
      question: "¿Cuáles son los métodos de pago aceptados?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
    },
    {
      question: "¿Puedo obtener facturas mensuales?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Praesent commodo cursus magna, vel scelerisque nisl consectetur et."
    },
    {
      question: "¿Hay reembolsos disponibles?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean eu leo quam. Pellentesque ornare sem lacinia quam venenatis vestibulum."
    },
    {
      question: "¿Cómo actualizo mi método de pago?",
      answer: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet."
    }
  ];

  const renderFAQCards = (faqs: FAQItem[]) => {
    return (
      <div className="faq-cards">
        {faqs.map((faq, index) => (
          <article key={index} className="faq-card">
            <h3 className="faq-question">{faq.question}</h3>
            <p className="faq-answer">{faq.answer}</p>
          </article>
        ))}
      </div>
    );
  };

  return (
    <>
      <section className="faq-section">
        <h2>Preguntas frecuentes</h2>
        {renderFAQCards(generalFAQs)}
      </section>

      <section className="faq-section">
        <h2>Facturación</h2>
        {renderFAQCards(billingFAQs)}
      </section>
    </>
  );
};

export default Help;