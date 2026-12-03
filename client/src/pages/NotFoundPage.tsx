import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Compass } from 'lucide-react';
import { Button } from '../components/common/Button.js';
import { Card } from '../components/common/Card.js';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[75vh] bg-[#FFFFFF] cyber-grid-bg flex items-center justify-center px-4 py-12">
      <Card accent="mustard" padding="lg" className="max-w-md w-full text-center space-y-5">
        <div className="inline-block px-3 py-1 bg-[#D7FF38] border border-[#111111] font-mono text-xs font-bold uppercase tracking-widest text-[#111111]">
          404 // PAGE NOT FOUND
        </div>
        <h1 className="font-anton text-4xl sm:text-5xl uppercase text-[#111111]">ROUTE NOT FOUND</h1>
        <p className="font-sans text-sm sm:text-base text-[#555555]">
          The page you looked for does not exist or moved to another room.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link to="/?view=entry">
            <Button variant="primary" icon={<Home className="w-4 h-4" />} className="w-full sm:w-auto">
              Home
            </Button>
          </Link>
          <Link to="/teachers">
            <Button variant="secondary" icon={<Compass className="w-4 h-4" />} className="w-full sm:w-auto">
              Find Teachers
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};
