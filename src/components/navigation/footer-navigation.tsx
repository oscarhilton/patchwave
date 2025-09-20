"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Github,
  Twitter,
  Youtube,
  Mail,
  Heart,
  ExternalLink,
  Music,
  FileText,
  HelpCircle,
  Shield,
  Zap,
} from "lucide-react";

interface FooterNavigationProps {
  className?: string;
  variant?: "default" | "minimal" | "extended";
  showNewsletter?: boolean;
  showSocial?: boolean;
}

const footerSections = [
  {
    title: "Product",
    links: [
      { name: "Features", href: "/features" },
      { name: "Pricing", href: "/pricing" },
      { name: "Templates", href: "/templates" },
      { name: "API", href: "/api" },
      { name: "Integrations", href: "/integrations" },
    ],
  },
  {
    title: "Resources",
    links: [
      { name: "Documentation", href: "/docs" },
      { name: "Tutorials", href: "/tutorials" },
      { name: "Help Center", href: "/help" },
      { name: "Community", href: "/community" },
      { name: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About", href: "/about" },
      { name: "Careers", href: "/careers" },
      { name: "Press", href: "/press" },
      { name: "Contact", href: "/contact" },
      { name: "Partners", href: "/partners" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
      { name: "Cookie Policy", href: "/cookies" },
      { name: "GDPR", href: "/gdpr" },
      { name: "Security", href: "/security" },
    ],
  },
];

const socialLinks = [
  { name: "GitHub", href: "https://github.com/patchwave", icon: Github },
  { name: "Twitter", href: "https://twitter.com/patchwave", icon: Twitter },
  { name: "YouTube", href: "https://youtube.com/patchwave", icon: Youtube },
  { name: "Email", href: "mailto:hello@patchwave.com", icon: Mail },
];

const quickActions = [
  { name: "Create Project", href: "/projects/new", icon: Music },
  { name: "Browse Templates", href: "/templates", icon: FileText },
  { name: "Get Help", href: "/help", icon: HelpCircle },
  { name: "View Status", href: "/status", icon: Shield },
];

export function FooterNavigation({
  className,
  variant = "default",
  showNewsletter = true,
  showSocial = true,
}: FooterNavigationProps) {
  const currentYear = new Date().getFullYear();

  if (variant === "minimal") {
    return (
      <footer className={cn("bg-gray-50 border-t border-gray-200", className)}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">P</span>
              </div>
              <span className="text-sm font-medium text-gray-900">
                Patchwave
              </span>
            </div>
            <div className="text-sm text-gray-500">
              © {currentYear} Patchwave. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className={cn("bg-gray-900 text-white", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
            {/* Brand Section */}
            <div className="lg:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">P</span>
                </div>
                <span className="text-xl font-bold">Patchwave</span>
              </div>
              <p className="text-gray-400 text-sm mb-6 max-w-md">
                The ultimate audio production platform for creators. Build,
                collaborate, and share your musical ideas with the world.
              </p>

              {/* Quick Actions */}
              <div className="space-y-2">
                <div className="text-sm font-medium text-gray-300 mb-3">
                  Quick Actions
                </div>
                {quickActions.map(action => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.name}
                      href={action.href}
                      className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                      <span>{action.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Footer Sections */}
            {footerSections.map(section => (
              <div key={section.title}>
                <h3 className="text-sm font-semibold text-white mb-4">
                  {section.title}
                </h3>
                <ul className="space-y-3">
                  {section.links.map(link => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="text-sm text-gray-400 hover:text-white transition-colors"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Section */}
        {showNewsletter && (
          <>
            <Separator className="bg-gray-800" />
            <div className="py-8">
              <div className="max-w-md">
                <h3 className="text-lg font-semibold text-white mb-2">
                  Stay Updated
                </h3>
                <p className="text-sm text-gray-400 mb-4">
                  Get the latest updates, tips, and new features delivered to
                  your inbox.
                </p>
                <div className="flex space-x-2">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    className="bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                  />
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    Subscribe
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Bottom Section */}
        <Separator className="bg-gray-800" />
        <div className="py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
            {/* Copyright */}
            <div className="text-sm text-gray-400">
              © {currentYear} Patchwave. All rights reserved.
            </div>

            {/* Social Links */}
            {showSocial && (
              <div className="flex items-center space-x-4">
                {socialLinks.map(social => {
                  const Icon = social.icon;
                  return (
                    <Link
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-white transition-colors"
                      aria-label={social.name}
                    >
                      <Icon className="h-5 w-5" />
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Additional Links */}
            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <Link
                href="/status"
                className="hover:text-white transition-colors"
              >
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>All systems operational</span>
                </div>
              </Link>
              <Link
                href="/changelog"
                className="hover:text-white transition-colors"
              >
                Changelog
              </Link>
            </div>
          </div>
        </div>

        {/* Extended Footer for extended variant */}
        {variant === "extended" && (
          <>
            <Separator className="bg-gray-800" />
            <div className="py-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <h4 className="text-sm font-semibold text-white mb-3">
                    Security & Compliance
                  </h4>
                  <div className="space-y-2 text-sm text-gray-400">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4" />
                      <span>SOC 2 Type II Certified</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Zap className="h-4 w-4" />
                      <span>99.9% Uptime SLA</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-white mb-3">
                    Made with
                  </h4>
                  <div className="flex items-center space-x-1 text-sm text-gray-400">
                    <Heart className="h-4 w-4 text-red-500" />
                    <span>in San Francisco</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-white mb-3">
                    Version
                  </h4>
                  <div className="text-sm text-gray-400">v1.0.0-beta</div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </footer>
  );
}
