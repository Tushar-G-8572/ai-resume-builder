export interface GenerateSummaryBody{
 experienceLevel:string,
 skills:string[],
 jobTitle:string
}

export interface GenerateSkillsBody{
 experienceLevel:string,
 jobTitle: string
}

export interface GenerateDescriptionBody{
 experienceLevel:string,
 jobTitle: string,
 techStack: string[]
}

export interface improveContentBody{
 content: string
}

export interface GenerateExperienceDescriptionBody{
 experienceLevel: string,
 techStack: string[],
 yearsOfExperience: number,
 jobRole: string
}