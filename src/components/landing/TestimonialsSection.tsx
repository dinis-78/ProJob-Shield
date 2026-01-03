import React, { useState } from 'react';
import { testimonials } from '@/data/sampleData';
import { StarIcon, ChevronRightIcon } from '@/components/icons/Icons';
import { useTranslation } from '@/i18n/I18nContext';

const TestimonialsSection: React.FC = () => {
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);

  const nextTestimonial = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section id="testimonials" className="py-20 lg:py-32 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 bg-blue-500/20 text-blue-300 font-semibold text-sm rounded-full mb-4">
            {t('testimonials.badge')}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
            {t('testimonials.title')}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400"> {t('testimonials.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-gray-400">
            {t('testimonials.subtitle')}
          </p>
        </div>

        {/* Featured Testimonial */}
        <div className="relative bg-white/5 backdrop-blur-lg rounded-3xl p-8 lg:p-12 border border-white/10 mb-12">
          <div className="grid lg:grid-cols-3 gap-8 items-center">
            {/* Image */}
            <div className="lg:col-span-1">
              <img
                src={testimonials[activeIndex].image}
                alt={testimonials[activeIndex].name}
                className="w-32 h-32 lg:w-48 lg:h-48 rounded-2xl object-cover mx-auto shadow-xl"
              />
            </div>

            {/* Content */}
            <div className="lg:col-span-2">
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <StarIcon
                    key={i}
                    className="w-6 h-6 text-yellow-400"
                    filled={i < testimonials[activeIndex].rating}
                  />
                ))}
              </div>

              {/* Quote */}
              <blockquote className="text-xl lg:text-2xl text-white font-medium leading-relaxed mb-6">
                "{testimonials[activeIndex].content}"
              </blockquote>

              {/* Author */}
              <div>
                <div className="text-white font-bold text-lg">{testimonials[activeIndex].name}</div>
                <div className="text-gray-400">
                  {testimonials[activeIndex].role}
                  {testimonials[activeIndex].company && ` at ${testimonials[activeIndex].company}`}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Arrows */}
          <div className="absolute top-1/2 -translate-y-1/2 left-4 lg:-left-6">
            <button
              onClick={prevTestimonial}
              className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <ChevronRightIcon className="w-6 h-6 text-gray-700 rotate-180" />
            </button>
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 right-4 lg:-right-6">
            <button
              onClick={nextTestimonial}
              className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <ChevronRightIcon className="w-6 h-6 text-gray-700" />
            </button>
          </div>
        </div>

        {/* Testimonial Thumbnails */}
        <div className="flex justify-center gap-4 flex-wrap">
          {testimonials.map((testimonial, index) => (
            <button
              key={testimonial.id}
              onClick={() => setActiveIndex(index)}
              className={`relative rounded-xl overflow-hidden transition-all ${
                activeIndex === index
                  ? 'ring-4 ring-blue-500 scale-110'
                  : 'opacity-50 hover:opacity-75'
              }`}
            >
              <img
                src={testimonial.image}
                alt={testimonial.name}
                className="w-16 h-16 object-cover"
              />
            </button>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="mt-16 pt-12 border-t border-white/10">
          <div className="text-center mb-8">
            <p className="text-gray-400">{t('hero.trustIndicator')}</p>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-16 opacity-50">
            {['ABC Construction', 'BuildRight Inc', 'Premier Contractors', 'Elite Builders', 'Pro Renovations'].map((company) => (
              <div key={company} className="text-white/60 font-bold text-lg">{company}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
