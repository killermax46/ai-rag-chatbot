const docs = [
  "Java supports OOP concepts like inheritance and polymorphism",
  "Database normalization reduces redundancy",
  "CPU scheduling includes FCFS, SJF, Round Robin"
];

export function retrieve(query: string) {
  return docs
    .filter(d => d.toLowerCase().includes(query.toLowerCase()))
    .join("\n");
}