import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { contactGraph, pageMeta } from "@/lib/seo";
import { site } from "@/lib/data";
import PageHero from "@/components/pages/PageHero";
import Faq from "@/components/pages/Faq";
import SectionHead from "@/components/pages/SectionHead";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import Marquee from "@/components/ui/Marquee";
import Clock from "@/components/ui/Clock";
import Tilt from "@/components/about/Tilt";
import HeroExtras from "@/components/contact/HeroExtras";
import SocialCards from "@/components/contact/SocialCards";
import AnalogClock from "@/components/contact/AnalogClock";
import "./contact.css";

export const metadata: Metadata = pageMeta("contact");

const BAND = ["Say hello", "Let's collaborate", "Websites", "Games", "Minecraft mods", "New ideas"];

export default function ContactPage() {
  // No form. Once site.email is filled in (lib/data.ts), SocialCards adds an Email row with a copy button.
  return (
    <div className="ct-page">
      <JsonLd data={contactGraph()} />
      <PageHero index="05" bg="contact" title="Contact" lead="Want to collaborate, have an idea or need a website? Say hello, I'd love to hear from you." />
      <HeroExtras timezone={site.timezone} targetId="ct-start" />

      <section className="sec-sm">
        <div className="wrap contact-grid">
          <Reveal>
            <SocialCards />
          </Reveal>

          <aside className="cinfo">
            <Reveal delay={140}>
              <Tilt max={5} scale={1.02}>
                <div className="cinfo-card spot ct-info">
                  <span className="cinfo-ic ct-pin"><Icon name="map-pin" size={20} /></span>
                  <div>
                    <p>Location</p>
                    <span>{site.location}</span>
                  </div>
                </div>
              </Tilt>
            </Reveal>
            <Reveal delay={200}>
              <Tilt max={5} scale={1.02}>
                <div className="cinfo-card spot ct-info">
                  <span className="cinfo-ic ct-wig"><Icon name="clock" size={20} /></span>
                  <div>
                    <p>Local time</p>
                    <span><Clock /></span>
                  </div>
                  <AnalogClock />
                </div>
              </Tilt>
            </Reveal>
            <Reveal delay={260}>
              <Tilt max={5} scale={1.02}>
                <div className="cinfo-card spot ct-info">
                  <span className="cinfo-ic ct-wig"><Icon name="zap" size={20} /></span>
                  <div>
                    <p>Reply time</p>
                    <span>Usually within a day</span>
                    <i className="ct-meter" aria-hidden><b /></i>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          </aside>
        </div>
      </section>

      <section className="ct-band" aria-hidden>
        <Marquee items={BAND} outline size="xl" duration={55} direction={-1} />
      </section>

      <section className="sec">
        <div className="wrap faq-wrap">
          <SectionHead index="01" title="FAQ" sub="Before you write" />
          <Faq />
        </div>
      </section>

    </div>
  );
}