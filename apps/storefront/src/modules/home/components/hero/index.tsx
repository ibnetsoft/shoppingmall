import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, Heading } from "@modules/common/components/ui"

const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "Online Store"

const Hero = () => {
  return (
    <section className="relative w-full min-h-[72vh] overflow-hidden border-b border-grey-20 bg-gradient-to-br from-[#F8F7F4] via-[#F2F1EC] to-[#E9E6DE] flex items-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#DFDBD0]/50 blur-3xl"
      />
      <div className="content-container relative z-10 py-24 flex flex-col items-center text-center gap-6">
        <span className="inline-flex items-center rounded-full border border-grey-30/80 bg-white/80 backdrop-blur px-4 py-1.5 text-xs font-medium tracking-wider text-grey-70 uppercase">
          New Season Collection
        </span>
        <Heading
          level="h1"
          className="text-4xl small:text-5xl font-semibold tracking-tight leading-tight text-grey-90"
        >
          {STORE_NAME}
        </Heading>
        <p className="max-w-lg text-base small:text-lg leading-relaxed text-grey-60">
          일상의 밀도를 높이는 엄선된 컬렉션. 심플한 디자인과 완성도 높은
          디테일을 지금 만나보세요.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <LocalizedClientLink href="/store">
            <Button
              variant="primary"
              size="large"
              className="rounded-full px-8 h-12 bg-grey-90 hover:bg-grey-80 text-white border-0"
            >
              전체 상품 보기
            </Button>
          </LocalizedClientLink>
          <LocalizedClientLink href="/wishlist">
            <Button
              variant="secondary"
              size="large"
              className="rounded-full px-7 h-12 bg-white/90 hover:bg-white border-grey-30 text-grey-80"
            >
              찜한 상품
            </Button>
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}

export default Hero
