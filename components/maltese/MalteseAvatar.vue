<template>
    <div class="relative inline-block" :class="sizeClass">
        <img
            :src="avatarSrc"
            :alt="alt"
            class="rounded-full border-3 border-white bg-primary-light object-cover w-full h-full"
            :class="{ 'animate-wiggle': animated }"
        />
        <!-- 在线状态 -->
        <span
            v-if="showStatus"
            class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white"
            :class="online ? 'bg-success' : 'bg-text-light'"
        ></span>
    </div>
</template>

<script setup lang="ts">
const { avatar } = useStickers();

const props = withDefaults(
    defineProps<{
        src?: string | null;
        user?: "golden" | "white";
        size?: "sm" | "md" | "lg" | "xl";
        alt?: string;
        animated?: boolean;
        showStatus?: boolean;
        online?: boolean;
    }>(),
    {
        size: "md",
        alt: "头像",
        animated: false,
        showStatus: false,
        online: false
    }
);

const avatarSrc = computed(() => {
    if (props.src) return props.src;
    if (props.user === "white") return avatar.white;
    return avatar.golden;
});

const sizeClass = computed(() => {
    const sizes = {
        sm: "w-8 h-8",
        md: "w-12 h-12",
        lg: "w-16 h-16",
        xl: "w-24 h-24"
    };
    return sizes[props.size];
});
</script>
