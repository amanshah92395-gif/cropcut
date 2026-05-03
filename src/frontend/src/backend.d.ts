import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    displayName: string;
    isPremium: boolean;
    userId: string;
    createdAt: bigint;
    avatarUrl?: string;
    projectCount: bigint;
}
export interface ExportRecord {
    fps: bigint;
    exportId: string;
    createdAt: bigint;
    resolution: string;
    projectId: string;
    fileUrl: string;
}
export interface Project {
    title: string;
    duration: number;
    thumbnailUrl?: string;
    userId: string;
    timelineJson: string;
    createdAt: bigint;
    updatedAt: bigint;
    projectId: string;
}
export interface Template {
    thumbnailUrl?: string;
    templateId: string;
    name: string;
    createdAt: bigint;
    tags: Array<string>;
    presetJson: string;
    category: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProfile(displayName: string): Promise<UserProfile>;
    createProject(title: string): Promise<Project>;
    createTemplate(name: string, category: string, presetJson: string, thumbnailUrl: string | null): Promise<Template>;
    deleteProject(projectId: string): Promise<boolean>;
    getCallerUserRole(): Promise<UserRole>;
    getExports(projectId: string): Promise<Array<ExportRecord>>;
    getProfile(userId: string): Promise<UserProfile | null>;
    getProject(projectId: string): Promise<Project | null>;
    getProjects(): Promise<Array<Project>>;
    getTemplate(templateId: string): Promise<Template | null>;
    getTemplates(): Promise<Array<Template>>;
    isCallerAdmin(): Promise<boolean>;
    requestAIBackgroundRemove(imageUrl: string): Promise<string>;
    requestAIBeautify(imageUrl: string): Promise<string>;
    requestAICaption(videoUrl: string): Promise<string>;
    requestAIThumbnail(projectId: string): Promise<Array<string>>;
    requestAIVoiceChange(audioUrl: string, effect: string): Promise<string>;
    saveExport(projectId: string, resolution: string, fps: bigint, fileUrl: string): Promise<ExportRecord>;
    updateProfile(displayName: string, avatarUrl: string | null, isPremium: boolean): Promise<UserProfile>;
    updateProject(projectId: string, title: string, timelineJson: string): Promise<Project | null>;
}
