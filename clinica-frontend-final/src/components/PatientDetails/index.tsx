import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { useParams } from "react-router";
import { toast } from "react-toastify";

interface Patient {
  id: string;
  fullName: string;
  healthInsurance?: string;
  allergies?: string;
}

interface Consult {
  id: string;
  patientId: string;
  reason: string;
  date: string;
  time: string;
  description: string;
  medication: string;
  dosagePrecautions: string;
}

interface Exam {
  id: string;
  patientId: string;
  name: string;
  date: string;
  time: string;
  type: string;
  laboratory: string;
  documentUrl: string;
  results: string;
}

type ConsultFormData = Omit<Consult, "id" | "patientId">;
type ExamFormData = Omit<Exam, "id" | "patientId">;

const createInitialConsultData = (): ConsultFormData => ({
  reason: "",
  date: "",
  time: "",
  description: "",
  medication: "",
  dosagePrecautions: "",
});

const createInitialExamData = (): ExamFormData => ({
  name: "",
  date: "",
  time: "",
  type: "",
  laboratory: "",
  documentUrl: "",
  results: "",
});

const PatientDetails = () => {
  const { id } = useParams<{ id: string }>();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [consults, setConsults] = useState<Consult[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [editingConsult, setEditingConsult] = useState<Consult | null>(null);
  const [editConsultData, setEditConsultData] =
    useState<ConsultFormData>(createInitialConsultData);
  const [isEditingConsult, setIsEditingConsult] = useState<boolean>(false);

  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [editExamData, setEditExamData] =
    useState<ExamFormData>(createInitialExamData);
  const [isEditingExam, setIsEditingExam] = useState<boolean>(false);

  useEffect(() => {
    const fetchPatientDetails = async (): Promise<void> => {
      if (!id) {
        toast.error("Identificador do paciente não informado.");
        setIsLoading(false);
        return;
      }

      try {
        const [patientRes, consultsRes, examsRes] = await Promise.all([
          axios.get<Patient>(`http://localhost:3000/patients/${id}`),
          axios.get<Consult[]>(
            `http://localhost:3000/consults?patientId=${id}`
          ),
          axios.get<Exam[]>(`http://localhost:3000/exams?patientId=${id}`),
        ]);

        setPatient(patientRes.data);
        setConsults(consultsRes.data);
        setExams(examsRes.data);
      } catch (error) {
        console.error("Erro ao obter os detalhes do paciente:", error);
        toast.error("Não foi possível carregar os detalhes do paciente.");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchPatientDetails();
  }, [id]);

  const handleEditConsult = (consult: Consult): void => {
    setEditingConsult(consult);

    setEditConsultData({
      reason: consult.reason,
      date: consult.date,
      time: consult.time,
      description: consult.description,
      medication: consult.medication,
      dosagePrecautions: consult.dosagePrecautions,
    });

    setIsEditingConsult(true);
  };

  const handleConsultInputChange = (
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const { name, value } = event.target;

    setEditConsultData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleUpdateConsult = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!editingConsult) return;

    const updatedConsult: Consult = {
      ...editingConsult,
      ...editConsultData,
    };

    try {
      await axios.put(
        `http://localhost:3000/consults/${editingConsult.id}`,
        updatedConsult
      );

      setConsults((previousConsults) =>
        previousConsults.map((consult) =>
          consult.id === editingConsult.id ? updatedConsult : consult
        )
      );

      toast.success("Consulta atualizada com sucesso!");
      setIsEditingConsult(false);
      setEditingConsult(null);
    } catch (error) {
      console.error("Erro ao atualizar consulta:", error);
      toast.error("Erro ao atualizar a consulta!");
    }
  };

  const handleDeleteConsult = async (consultId: string): Promise<void> => {
    try {
      await axios.delete(`http://localhost:3000/consults/${consultId}`);

      setConsults((previousConsults) =>
        previousConsults.filter((consult) => consult.id !== consultId)
      );

      toast.success("Consulta excluída com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir consulta:", error);
      toast.error("Erro ao excluir consulta!");
    }
  };

  const handleEditExam = (exam: Exam): void => {
    setEditingExam(exam);

    setEditExamData({
      name: exam.name,
      date: exam.date,
      time: exam.time,
      type: exam.type,
      laboratory: exam.laboratory,
      documentUrl: exam.documentUrl,
      results: exam.results,
    });

    setIsEditingExam(true);
  };

  const handleExamInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = event.target;

    setEditExamData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleUpdateExam = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!editingExam) return;

    const updatedExam: Exam = {
      ...editingExam,
      ...editExamData,
    };

    try {
      await axios.put(
        `http://localhost:3000/exams/${editingExam.id}`,
        updatedExam
      );

      setExams((previousExams) =>
        previousExams.map((exam) =>
          exam.id === editingExam.id ? updatedExam : exam
        )
      );

      toast.success("Exame atualizado com sucesso!");
      setIsEditingExam(false);
      setEditingExam(null);
    } catch (error) {
      console.error("Erro ao atualizar exame:", error);
      toast.error("Erro ao atualizar o exame!");
    }
  };

  const handleDeleteExam = async (examId: string): Promise<void> => {
    try {
      await axios.delete(`http://localhost:3000/exams/${examId}`);

      setExams((previousExams) =>
        previousExams.filter((exam) => exam.id !== examId)
      );

      toast.success("Exame excluído com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir exame:", error);
      toast.error("Erro ao excluir o exame!");
    }
  };

  if (isLoading) {
    return <p className="p-6">Carregando...</p>;
  }

  if (!patient) {
    return <p className="p-6">Paciente não encontrado.</p>;
  }

  return (
    <section className="p-6 max-w-5xl mx-auto">
      {/* Dados do paciente */}
      <div className="bg-white rounded-2xl shadow-md p-6 mb-8 border border-gray-100">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          {patient.fullName}
        </h2>

        <p>
          <span className="font-semibold">Convênio:</span>{" "}
          {patient.healthInsurance || "Não informado"}
        </p>

        <p>
          <span className="font-semibold">Alergias:</span>{" "}
          {patient.allergies || "Não informado"}
        </p>
      </div>

      {/* Histórico de consultas */}
      <div className="bg-white rounded-2xl shadow-md p-6 mb-8 border border-gray-100">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">
          Histórico de Consultas
        </h3>

        {isEditingConsult ? (
          <form onSubmit={handleUpdateConsult} className="space-y-4">
            {(
              Object.keys(editConsultData) as Array<keyof ConsultFormData>
            ).map((key) => (
              <div key={key}>
                <label
                  htmlFor={`consult-${key}`}
                  className="block text-sm font-medium text-gray-700 capitalize mb-1"
                >
                  {key === "dosagePrecautions"
                    ? "Dosagem e Precauções"
                    : key.charAt(0).toUpperCase() + key.slice(1)}
                </label>

                <input
                  id={`consult-${key}`}
                  name={key}
                  type={key === "date" ? "date" : key === "time" ? "time" : "text"}
                  value={editConsultData[key]}
                  onChange={handleConsultInputChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
            ))}

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
              >
                Salvar
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsEditingConsult(false);
                  setEditingConsult(null);
                }}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition"
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : consults.length === 0 ? (
          <p className="text-gray-500">Nenhuma consulta encontrada.</p>
        ) : (
          consults.map((consult) => (
            <div
              key={consult.id}
              className="border rounded-xl p-4 mb-4 bg-gray-50 hover:bg-gray-100 transition"
            >
              <p>
                <strong>Consulta:</strong> {consult.reason}
              </p>
              <p>
                <strong>Data:</strong> {consult.date} - {consult.time}
              </p>
              <p>
                <strong>Descrição:</strong> {consult.description}
              </p>
              <p>
                <strong>Medicação:</strong> {consult.medication}
              </p>
              <p>
                <strong>Dosagem e Precauções:</strong>{" "}
                {consult.dosagePrecautions}
              </p>

              <div className="flex gap-3 mt-3">
                <button
                  type="button"
                  onClick={() => handleEditConsult(consult)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-sm"
                >
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteConsult(consult.id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-sm"
                >
                  Deletar
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Histórico de exames */}
      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">
          Histórico de Exames
        </h3>

        {isEditingExam ? (
          <form onSubmit={handleUpdateExam} className="space-y-4">
            {(Object.keys(editExamData) as Array<keyof ExamFormData>).map(
              (key) => (
                <div key={key}>
                  <label
                    htmlFor={`exam-${key}`}
                    className="block text-sm font-medium text-gray-700 capitalize mb-1"
                  >
                    {key === "documentUrl"
                      ? "URL do Documento"
                      : key.charAt(0).toUpperCase() + key.slice(1)}
                  </label>

                  {key === "results" ? (
                    <textarea
                      id={`exam-${key}`}
                      name={key}
                      value={editExamData[key]}
                      onChange={handleExamInputChange}
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      rows={3}
                      required
                    />
                  ) : (
                    <input
                      id={`exam-${key}`}
                      name={key}
                      type={
                        key === "date"
                          ? "date"
                          : key === "time"
                            ? "time"
                            : key === "documentUrl"
                              ? "url"
                              : "text"
                      }
                      value={editExamData[key]}
                      onChange={handleExamInputChange}
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      required={key !== "documentUrl"}
                    />
                  )}
                </div>
              )
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
              >
                Salvar
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsEditingExam(false);
                  setEditingExam(null);
                }}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg transition"
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : exams.length === 0 ? (
          <p className="text-gray-500">Nenhum exame encontrado.</p>
        ) : (
          exams.map((exam) => (
            <div
              key={exam.id}
              className="border rounded-xl p-4 mb-4 bg-gray-50 hover:bg-gray-100 transition"
            >
              <p>
                <strong>Exame:</strong> {exam.name}
              </p>
              <p>
                <strong>Data:</strong> {exam.date} - {exam.time}
              </p>
              <p>
                <strong>Tipo:</strong> {exam.type}
              </p>
              <p>
                <strong>Laboratório:</strong> {exam.laboratory}
              </p>
              <p>
                <strong>Documento:</strong>{" "}
                {exam.documentUrl ? (
                  <a
                    href={exam.documentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline"
                  >
                    Acessar documento
                  </a>
                ) : (
                  "Não informado"
                )}
              </p>
              <p>
                <strong>Resultados:</strong> {exam.results}
              </p>

              <div className="flex gap-3 mt-3">
                <button
                  type="button"
                  onClick={() => handleEditExam(exam)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-sm"
                >
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteExam(exam.id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-sm"
                >
                  Deletar
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default PatientDetails;