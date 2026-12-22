import studentsData from "./students.json";

export interface Student {
    id: number;
    name: string;
    email: string;
}

const students: Student[] = studentsData;

export const studentDirectory = {
    async list() {
        return students;
    },

    async findById(id: number) {
        return students.find((s) => s.id === id) ?? null; 
    },
};