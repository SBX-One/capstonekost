<script setup></script>

<template>
    <section aria-labelledby="about-heading" class="w-full px-300 mobile:px-400 tablet:px-600 laptop:px-800 mx-auto desktop:max-w-wide desktop-lg:max-w-ultra py-500 tablet:py-700 laptop-sm:py-800 laptop:py-1000 desktop-lg:py-1100 bg-bg-default flex flex-col items-start laptop-sm:items-center gap-500 tablet:gap-700">
        <span class="px-4 py-2 w-fit border border-border-default rounded-xl text-body-md text-text-secondary bg-transparent select-none"> About Us </span>

        <div class="flex flex-col items-center gap-500 tablet:gap-900 w-full">
            <div data-aos="fade-up" class="flex flex-col items-start laptop-sm:items-center text-left laptop-sm:text-center max-w-prose laptop-sm:max-w-3xl w-full gap-5 tablet:gap-6 self-start laptop-sm:self-center">
                <h2 id="about-heading" class="text-h3 tablet:text-h2 text-text-primary tracking-tight leading-snug text-balance">More Than Just a Place to Stay</h2>
                <p class="text-body-md tablet:text-body-lg text-text-secondary text-pretty">
                    KOSANMU is a modern boarding house created to provide a comfortable, practical, and welcoming place to live. We offer different room options and essential facilities to support
                    everyday needs, making it easier for residents to find a space that feels right for them.
                </p>
            </div>

            <div data-aos="fade-up" data-aos-delay="75" class="grid grid-cols-3 items-center gap-4 tablet:gap-5 laptop-sm:gap-6 w-full max-w-xl tablet:max-w-2xl laptop:max-w-4xl">
                <div class="flex flex-col gap-3 tablet:gap-4 laptop-sm:gap-5">
                    <div class="relative w-full aspect-square overflow-hidden rounded-xl">
                        <img
                            src="@/assets/images/landing/about/about-bedroom-corner-window.webp"
                            alt="Kosanmu cozy corner bedroom by the window with dark panel"
                            width="340"
                            height="604"
                            class="absolute inset-0 w-full h-full object-cover object-top"
                            loading="lazy"
                            decoding="async"
                        />
                    </div>
                    <div class="relative w-full aspect-square overflow-hidden rounded-xl">
                        <img
                            src="@/assets/images/landing/about/about-bedroom-warm-panel.webp"
                            alt="Kosanmu bedroom with warm wall lighting and beige headboard"
                            width="340"
                            height="604"
                            class="absolute inset-0 w-full h-full object-cover object-center"
                            loading="lazy"
                            decoding="async"
                        />
                    </div>
                </div>

                <div class="flex flex-col gap-3 tablet:gap-4 laptop-sm:gap-5">
                    <div class="relative w-full aspect-10/11 overflow-hidden rounded-xl">
                        <img
                            src="@/assets/images/landing/about/about-bedroom-master-ac.webp"
                            alt="Kosanmu spacious master bedroom with air conditioner"
                            width="340"
                            height="604"
                            class="absolute inset-0 w-full h-full object-cover object-center"
                            loading="lazy"
                            decoding="async"
                        />
                    </div>
                    <div class="relative w-full aspect-10/11 overflow-hidden rounded-xl">
                        <img
                            src="@/assets/images/landing/about/about-bedroom-minimalist-art.webp"
                            alt="Kosanmu minimalist bedroom featuring wall frame art"
                            width="340"
                            height="604"
                            class="absolute inset-0 w-full h-full object-cover object-center"
                            loading="lazy"
                            decoding="async"
                        />
                    </div>
                </div>

                <div class="flex flex-col gap-3 tablet:gap-4 laptop-sm:gap-5">
                    <div class="relative w-full aspect-square overflow-hidden rounded-xl">
                        <img
                            src="@/assets/images/landing/about/about-bedroom-bright-lounge.webp"
                            alt="Kosanmu bright room interior with reading lounge armchair"
                            width="340"
                            height="604"
                            class="absolute inset-0 w-full h-full object-cover object-center"
                            loading="lazy"
                            decoding="async"
                        />
                    </div>
                    <div class="relative w-full aspect-square overflow-hidden rounded-xl">
                        <img
                            src="@/assets/images/landing/about/about-bedroom-black-headboard.webp"
                            alt="Kosanmu modern room with sleek black headboard"
                            width="340"
                            height="604"
                            class="absolute inset-0 w-full h-full object-cover object-center"
                            loading="lazy"
                            decoding="async"
                        />
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>
