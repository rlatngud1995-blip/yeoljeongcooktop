"use client";

import Link from "next/link";
import { useState } from "react";

import { COMPANY, PHONE, PHONE_DISPLAY, smsHref } from "../lib/site";
import { SERVICES } from "../lib/services";
import { GUIDES } from "../lib/guides";
import { REGIONS } from "../lib/regions";

export default function Home() {
  const [menuOpen, setMenuOpen] =
    useState(false);

  return (
    <main>
      {/* =====================================
          HEADER
      ====================================== */}

      <header className="header">
        <div className="header-inner">
          <Link
            href="/"
            className="logo"
          >
            <span className="logo-icon">
              🔥
            </span>

            <span>{COMPANY}</span>
          </Link>

          <button
            className="menu-button"
            onClick={() =>
              setMenuOpen(!menuOpen)
            }
            aria-label="메뉴 열기"
          >
            ☰
          </button>

          <nav
            className={`nav ${
              menuOpen ? "open" : ""
            }`}
          >
            <Link href="#services">
              서비스
            </Link>

            <Link href="/area">
              출장지역
            </Link>

            <Link href="/guide">
              가이드
            </Link>

            <Link href="#process">
              작업안내
            </Link>

            <a
              href={`tel:${PHONE}`}
              className="nav-call"
            >
              전화상담
            </a>
          </nav>
        </div>
      </header>

      {/* =====================================
          HERO
      ====================================== */}

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-badge">
            전국 출장 · 쿡탑 전문 시공
          </div>

          <h1>
            쿡탑 교체부터
            <br />

            <strong>
              상판 타공까지 한번에
            </strong>
          </h1>

          <p className="hero-description">
            빌트인 쿡탑 · 가스쿡탑 ·
            인덕션·전기레인지 · 가스레인지
            <br />
            교체와 주방 상판 타공을
            전문으로 진행합니다.
          </p>

          <div className="hero-keywords">
            {["빌트인쿡탑교체", "가스쿡탑교체", "인덕션교체", "가스레인지교체", "쿡탑타공"].map((k) => (
              <span key={k}>{k}</span>
            ))}
          </div>

          <div className="hero-buttons">
            <a
              href={`tel:${PHONE}`}
              className="primary-button"
            >
              ☎ 전화 상담
            </a>

            <a
              href={smsHref()}
              className="secondary-button"
            >
              📷 문자로 사진 견적
            </a>
          </div>
        </div>
      </section>

      {/* =====================================
          QUICK INFO
      ====================================== */}

      <section className="quick-info">
        <div className="quick-card">
          <strong>
            전국 출장
          </strong>

          <span>
            전국 시·군·구 상담
          </span>
        </div>

        <div className="quick-card">
          <strong>
            규격 확인
          </strong>

          <span>
            제품·타공 사이즈 확인
          </span>
        </div>

        <div className="quick-card">
          <strong>
            교체 + 타공
          </strong>

          <span>
            한 번에 시공 가능
          </span>
        </div>

        <div className="quick-card">
          <strong>
            전문 상담
          </strong>

          <span>
            현장 사진 상담 가능
          </span>
        </div>
      </section>

      {/* =====================================
          SERVICE
      ====================================== */}

      <section
        id="services"
        className="section"
      >
        <div className="section-heading">
          <span>
            YEOLJEONG COOKTOP
          </span>

          <h2>
            쿡탑 전문 서비스
          </h2>

          <p>
            제품 교체부터 상판 규격
            변경과 타공까지 현장
            상황에 맞춰 작업합니다.
          </p>
        </div>

        <div className="service-grid">
          {SERVICES.map(
            (service) => (
              <Link
                href={`/services/${service.slug}`}
                className="service-card"
                key={service.slug}
              >
                <div className="service-image-wrap">
                  <img
                    src={service.photo.src}
                    alt={service.photo.alt}
                    className="service-image"
                  />
                </div>

                <div className="service-content">
                  <h3>
                    {service.name}
                  </h3>

                  <p>
                    {service.summary}
                  </p>

                  <span className="more">
                    자세히 보기 →
                  </span>
                </div>
              </Link>
            )
          )}
        </div>
      </section>

      {/* =====================================
          REGION
      ====================================== */}

      <section
        id="regions"
        className="region-section"
      >
        <div className="section-heading">
          <span>
            NATIONWIDE SERVICE
          </span>

          <h2>
            전국 출장 가능합니다
          </h2>

          <p>
            서울부터 제주까지 전국
            지역별 상담이 가능합니다.
          </p>
        </div>

        <div className="region-grid">
          {REGIONS.map((region) => (
            <Link
              key={region.slug}
              href={`/area/${region.slug}`}
              className="region-button"
            >
              {region.name}
            </Link>
          ))}
        </div>

        <p className="region-notice">
          ※ 지역 및 현장 상황에 따라
          출장 가능 여부가 달라질 수
          있습니다.
        </p>
      </section>

      {/* =====================================
          PROCESS
      ====================================== */}

      <section
        id="process"
        className="section"
      >
        <div className="section-heading">
          <span>
            PROCESS
          </span>

          <h2>
            쿡탑 교체 진행 과정
          </h2>
        </div>

        <div className="process-grid">
          <div className="process-card">
            <b>01</b>

            <h3>
              현장 사진 상담
            </h3>

            <p>
              기존 쿡탑과 주방 상판
              사진을 확인합니다.
            </p>
          </div>

          <div className="process-card">
            <b>02</b>

            <h3>
              제품 규격 확인
            </h3>

            <p>
              기존 타공 사이즈와 신규
              제품 규격을 확인합니다.
            </p>
          </div>

          <div className="process-card">
            <b>03</b>

            <h3>
              교체·타공 작업
            </h3>

            <p>
              필요 시 기존 상판을
              확장 또는 추가 타공합니다.
            </p>
          </div>

          <div className="process-card">
            <b>04</b>

            <h3>
              설치 확인
            </h3>

            <p>
              제품 설치 상태와 마감
              상태를 최종 확인합니다.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================
          GUIDE
      ====================================== */}

      <section className="section">
        <div className="section-heading">
          <span>GUIDE</span>

          <h2>교체 전에 읽어 보세요</h2>
        </div>

        <div className="svc-list">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/guide/${g.slug}`}>
              <strong>{g.title}</strong>
              <span>{g.description}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================
          CTA
      ====================================== */}

      <section className="cta">
        <div>
          <span>
            전국 쿡탑 전문
          </span>

          <h2>
            교체할 제품과
            <br />
            기존 쿡탑 사진을 보내주세요.
          </h2>

          <p>
            현장 사진과 제품 모델명을
            확인하면 더욱 정확한 상담이
            가능합니다.
          </p>
        </div>

        <a
          href={`tel:${PHONE}`}
          className="cta-button"
        >
          ☎ {PHONE_DISPLAY}
        </a>
      </section>

      {/* =====================================
          FOOTER
      ====================================== */}

      <footer className="footer">
        <div className="footer-logo">
          🔥 {COMPANY}
        </div>

        <p>
          전국 쿡탑 · 인덕션 ·
          가스레인지 교체 및 주방
          상판 타공 전문
        </p>

        <p>
          전화상담 {PHONE_DISPLAY}
        </p>

        <p className="copyright">
          © {new Date().getFullYear()}{" "}
          {COMPANY}. All rights reserved.
        </p>
      </footer>

      {/* =====================================
          MOBILE CALL
      ====================================== */}

      <div className="mobile-bottom">
        <a href={`tel:${PHONE}`}>
          ☎ 열정쿡탑 {PHONE_DISPLAY}
        </a>
      </div>
    </main>
  );
}
