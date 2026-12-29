import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, Heading } from "@modules/common/components/ui"

const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "Online Store"

const Hero = () => {
  return (
    <div className="h-[75vh] w-full border-b border-ui-border-base relative bg-ui-bg-subtle">
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center small:p-32 gap-6 px-6">
        <span>
          <Heading
            level="h1"
            className="text-3xl leading-10 text-ui-fg-base font-normal"
          >
            {STORE_NAME}
          </Heading>
          <Heading
            level="h2"
            className="text-xl leading-8 text-ui-fg-subtle font-normal mt-2"
          >
            새로운 컬렉션과 인기 상품을 만나보세요
          </Heading>
        </span>
        <LocalizedClientLink href="/store">
          <Button variant="secondary">전체 상품 보기</Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default Hero
