import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const HeroBanner: React.FC = () => {
  return (
    <section className="relative h-[70vh] min-h-[500px] bg-gradient-to-r from-gray-100 to-gray-200">
      <div className="absolute inset-0">
        <img
          src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20woman%20in%20minimalist%20black%20dress%20posing%20in%20modern%20studio%20setting%2C%20clean%20background%2C%20fashion%20photography%20style%2C%20high%20quality%2C%20professional%20lighting&image_size=landscape_16_9"
          alt="Fashion Model"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
      </div>
      
      <div className="relative z-10 h-full flex items-center justify-center">
        <div className="text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-light text-gray-900 mb-6">
            New Season
            <br />
            <span className="font-normal">Collection</span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
            Discover the latest trends in women's fashion. From elegant dresses to casual essentials, 
            find your perfect style for every occasion.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/products?filter=new"
              className="inline-flex items-center px-8 py-4 bg-gray-900 text-white font-medium rounded-none hover:bg-gray-800 transition-all duration-300 transform hover:scale-105"
            >
              Shop New Arrivals
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            
            <Link
              to="/products"
              className="inline-flex items-center px-8 py-4 border-2 border-gray-900 text-gray-900 font-medium rounded-none hover:bg-gray-900 hover:text-white transition-all duration-300"
            >
              Explore Collection
            </Link>
          </div>
        </div>
      </div>
      
      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-gray-700 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-gray-700 rounded-full mt-2 animate-pulse"></div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;