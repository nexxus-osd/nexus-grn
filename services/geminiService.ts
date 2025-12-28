
import { aiService } from './aiBackend';
import { ProjectType } from '../types';

export const generateProjectStructure = async (
    idea: string, 
    type: ProjectType
): Promise<any> => {
    try {
        const prompt = `
        Act as a Project Management Systems Architect. 
        Create a structured project plan for a "${type}" project based on this idea: "${idea}".
        
        Adhere to these specific workflows based on the type:
        - Ebook: Ideation -> Outline -> Writing Chapters -> Editorial Review -> Layout.
        - Libro Ilustrado: Moodboard -> Sketches -> Final Art -> Layout -> Export.
        - Libro para Colorear: Themes -> Outline Generation -> Line Art Creation -> Page Numbering -> Final Cover.
        - Storybook: Characters -> Story Arcs -> Scenes -> Narrative -> Final Polishing.
        - Manual: Scope -> Information Gathering -> Step-by-Step Draft -> Tech Review -> Visualization.
        - Juego Educativo/Lúdico: Concept -> Learning Objectives -> Gameplay Mechanics -> Level Design -> Prototyping -> QA.

        Return a JSON object with:
        - projectTitle (string)
        - description (string)
        - tasks (array of objects with title, type, priority (Crítica, Alta, Media, Baja), and subtasks (array of strings)).
        `;

        const text = await aiService.generateText(prompt, 'gemini', 'gemini-2.0-flash-exp', "You are a JSON generator. Output valid JSON only.");
        
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);

    } catch (error) {
        console.error("Gemini Architect Error:", error);
        throw error;
    }
};

export const generateSoftTechRoadmap = async (
    name: string,
    description: string,
    agents: { name: string; role: string }[]
): Promise<any> => {
    try {
        const prompt = `
        Act as a Senior Software Engineer and CTO.
        Create a software development roadmap for the project "${name}".
        Project Description: ${description}
        Team Composition: ${agents.map(a => `${a.name} (${a.role})`).join(', ')}.

        Generate a 4-phase roadmap (Analysis, Development, Testing, Deployment).
        For each phase, provide a Phase Name, Description, and 3 specific Milestones that utilize the roles of the agents.

        Return a JSON array of phase objects.
        `;

        const text = await aiService.generateText(prompt, 'gemini', 'gemini-2.0-flash-exp', "You are a JSON generator. Output valid JSON only.");
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);

    } catch (error) {
        console.error("Roadmap Generation Error:", error);
        return [];
    }
};

export const forgeWebsiteStructure = async (description: string): Promise<any> => {
    try {
        const prompt = `Act as a Web Designer. Analyze this website idea: "${description}".
        Generate a detailed website structure.
        Return a single JSON object with:
        - siteName (string)
        - theme (object with primaryColor (hex), secondaryColor (hex), accentColor (hex), font (Sans-serif, Serif, Monospace))
        - sections (array of objects. Each MUST have a 'type' from this exact list: [Hero, Features, Pricing, Testimonials, Gallery, Contact, Footer, Content]. Also include title, subtitle, and bodyCopy for each)
        - seo (object with metaTitle, metaDescription, keywords array)
        
        Ensure valid JSON.`;

        const text = await aiService.generateText(prompt, 'gemini', 'gemini-2.0-flash-exp', "You are a JSON generator. Output valid JSON only.");
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (e) {
        console.error("Web Forge Error", e);
        return {};
    }
};

export const forgeAppArchitecture = async (description: string): Promise<any> => {
    try {
        const prompt = `Analyze this app idea: "${description}". 
        Return a JSON with:
        - suggestedName (string short)
        - category (Productivity, Finance, Utilities, AI Tools, Marketing)
        - capabilities (array of 5 technical tags)
        - initialVersion (string like 1.0.0)
        - technicalSummary (short string)`;

        const text = await aiService.generateText(prompt, 'gemini', 'gemini-2.0-flash-exp', "You are a JSON generator. Output valid JSON only.");
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanText);
    } catch (e) {
        console.error("Forge Error", e);
        return { suggestedName: "Nexus App", category: "Productivity", capabilities: ["IA", "API"], initialVersion: "1.0.0", technicalSummary: "Error forge" };
    }
};

export const summarizeProgress = async (projectData: any) => {
    try {
        const text = await aiService.generateText(
            `Summarize the current status of this project in 2 sentences based on this data: ${JSON.stringify(projectData)}`,
             'gemini', 
             'gemini-2.0-flash-exp'
        );
        return text;
    } catch (e) {
        return "Could not generate summary.";
    }
}

export const analyzeImageStyle = async (imageBase64: string): Promise<string> => {
    try {
        return 'highly detailed, artistic style, 8k resolution, cinematic lighting'; 
    } catch (e) {
        console.error('Style Analysis Error', e);
        return '';
    }
};
