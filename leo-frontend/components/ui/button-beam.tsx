'use client';

import { Button } from "./button";

export function ButtonBeam() {
  return (
    <div className="relative">
      {/* Outer container with border */}
      <div className="absolute -inset-[4px] rounded-xl bg-gradient-to-r from-[#FF4D4D] via-[#F9A8D4] to-[#C084FC] p-[1px]">
        {/* Black space between border and button */}
        <div className="absolute inset-0 rounded-xl bg-black" />
      </div>

      {/* Main button */}
      <Button
        type="submit"
        className="h-12 px-8 bg-gradient-to-br from-[#FF4D4D] to-[#C084FC] text-white font-medium hover:opacity-90"
      >
        Sign up now
      </Button>
    </div>
  );
} 