"use client";
import { ConnectWalletButton } from './ConnectWalletButton';

import { useState } from "react";
import sdk from "@farcaster/frame-sdk";
import { useMiniApp } from "@neynar/react";

type HeaderProps = {
  neynarUser?: {
    fid: number;
    score: number;
  } | null;
};

export function Header({ neynarUser }: HeaderProps) {
  const { context } = useMiniApp();
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [hasClickedPfp, setHasClickedPfp] = useState(false);

  return (
    <div className="absolute right-3 top-3 z-50 flex items-center gap-3 sm:right-6">
      {/* Connect Wallet Button - Top Right */}
      <div className="shrink-0">
        <ConnectWalletButton />
      </div>
      {context?.user && (
        <button
          className="cursor-pointer rounded-full"
          onClick={() => {
            setIsUserDropdownOpen(!isUserDropdownOpen);
            setHasClickedPfp(true);
          }}
          aria-label="Open profile menu"
        >
          {context.user.pfpUrl && (
            <img
              src={context.user.pfpUrl}
              alt="Profile"
              className="w-10 h-10 rounded-full border-2 border-primary"
            />
          )}
        </button>
      )}
      {context?.user && (
        <>
          {!hasClickedPfp && (
            <div className="absolute right-0 top-full mt-1 text-xs text-primary flex items-center justify-end gap-1 pr-2">
              <span className="text-[10px]">↑</span> Click PFP!{" "}
              <span className="text-[10px]">↑</span>
            </div>
          )}

          {isUserDropdownOpen && (
            <div className="absolute top-full right-0 z-50 w-fit mt-1 bg-card text-card-foreground rounded-lg shadow-lg border border-border">
              <div className="p-3 space-y-2">
                <div className="text-right">
                  <h3
                    className="font-bold text-sm hover:underline cursor-pointer inline-block text-foreground"
                    onClick={() => {
                      sdk.actions
                        .viewProfile({ fid: context.user.fid })
                        .catch((error) => console.warn('View profile failed:', error));
                    }}
                  >
                    {context.user.displayName || context.user.username}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    @{context.user.username}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    FID: {context.user.fid}
                  </p>
                  {neynarUser && (
                    <>
                      <p className="text-xs text-muted-foreground">
                        Neynar Score: {neynarUser.score}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
