import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Modal from "../../components/Modal";

interface Patient {
  id: string;
  fullName: string;
  healthInsurance?: string;
  email?: string;
  phone?: string;
}

interface ExamFormData {
  name: string;
  date: string;
  time: string;
  type: string;
  laboratory: string;
  documentUrl: string;
  results: string;
}

const createInitialExamData = (): ExamFormData => ({
  name: "",
  date: "",
  time: "",
  type: "",
  laboratory: "",
  documentUrl: "",
  results: "",
});

const ExamsForm = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [examData, setExamData] =
    useState<ExamFormData>(createInitialExamData);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Busca os pacientes ao carregar o componente
  useEffect(() => {
    const fetchPatients = async (): Promise<void> => {
      try {
        const response = await axios.get<Patient[]>(
          "http://localhost:3000/patients"
        );

        setPatients(response.data);
        setFilteredPatients(response.data);
      } catch (error) {
        console.error("Erro ao obter dados dos pacientes:", error);
        toast.error("Não foi possível carregar os pacientes.");
      }
    };

    void fetchPatients();
  }, []);

  // Filtra os pacientes pelo nome ou identificador
  const handleSearchChange = (
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const searchTerm = event.target.value.toLowerCase().trim();

    const filtered = patients.filter(
      (patient) =>
        patient.fullName.toLowerCase().includes(searchTerm) ||
        patient.id.toString().toLowerCase().includes(searchTerm)
    );

    setFilteredPatients(filtered);
  };

  // Seleciona um paciente e abre o modal
  const handleSelectModal = (patient: Patient): void => {
    setSelectedPatient(patient);
    setIsModalOpen(true);
  };

  // Fecha o modal e limpa o paciente selecionado
  const handleCloseModal = (): void => {
    setSelectedPatient(null);
    setIsModalOpen(false);
  };

  // Atualiza os campos do formulário
  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = event.target;

    setExamData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // Restaura os campos para os valores iniciais
  const resetForm = (): void => {
    setExamData(createInitialExamData());
  };

  // Salva o exame no JSON Server
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!selectedPatient) {
      toast.error("Selecione um paciente antes de cadastrar o exame.");
      return;
    }

    try {
      setIsSaving(true);

      const examToAdd = {
        ...examData,
        patientId: selectedPatient.id,
      };

      await axios.post("http://localhost:3000/exams", examToAdd);

      toast.success("Exame cadastrado com sucesso!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: true,
      });

      resetForm();
      handleCloseModal();
    } catch (error) {
      console.error("Erro ao cadastrar exame:", error);

      toast.error("Erro ao cadastrar o exame!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="p-6 text-gray-800">
      {/* Campo de busca */}
      <div className="mb-6">
        <label
          htmlFor="patientSearch"
          className="block text-sm font-semibold mb-2"
        >
          Buscar paciente para cadastrar exame
        </label>

        <input
          type="text"
          id="patientSearch"
          onChange={handleSearchChange}
          placeholder="Digite o nome ou registro do paciente"
          className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
        />
      </div>

      {/* Lista de pacientes */}
      <ul className="space-y-3">
        {filteredPatients.map((patient) => (
          <li
            key={patient.id}
            className="p-4 border rounded-lg shadow-sm flex justify-between items-center hover:bg-gray-50 transition"
          >
            <div>
              <p className="text-sm">
                <strong>Registro:</strong> {patient.id}
              </p>

              <p className="text-sm">
                <strong>Nome:</strong> {patient.fullName}
              </p>

              <p className="text-sm">
                <strong>Convênio:</strong>{" "}
                {patient.healthInsurance || "Não informado"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleSelectModal(patient)}
              className="bg-cyan-700 text-white px-3 py-1.5 rounded-lg hover:bg-cyan-600 transition"
            >
              Selecionar
            </button>
          </li>
        ))}
      </ul>

      {/* Modal de cadastro de exame */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        {selectedPatient && (
          <>
            <h2 className="text-lg font-bold mb-4 text-cyan-700">
              Cadastrar exame para {selectedPatient.fullName}
            </h2>

            {/* Dados básicos do paciente */}
            <div className="mb-4 text-sm text-gray-700">
              <p>
                <strong>Email:</strong>{" "}
                {selectedPatient.email || "Não informado"}
              </p>

              <p>
                <strong>Telefone:</strong>{" "}
                {selectedPatient.phone || "Não informado"}
              </p>
            </div>

            {/* Formulário do exame */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium mb-1"
                >
                  Nome do Exame
                </label>

                <input
                  type="text"
                  id="name"
                  name="name"
                  value={examData.name}
                  onChange={handleInputChange}
                  required
                  minLength={5}
                  maxLength={50}
                  className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="date"
                    className="block text-sm font-medium mb-1"
                  >
                    Data do Exame
                  </label>

                  <input
                    type="date"
                    id="date"
                    name="date"
                    value={examData.date}
                    onChange={handleInputChange}
                    required
                    className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="time"
                    className="block text-sm font-medium mb-1"
                  >
                    Horário
                  </label>

                  <input
                    type="time"
                    id="time"
                    name="time"
                    value={examData.time}
                    onChange={handleInputChange}
                    required
                    className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="type"
                  className="block text-sm font-medium mb-1"
                >
                  Tipo do Exame
                </label>

                <input
                  type="text"
                  id="type"
                  name="type"
                  value={examData.type}
                  onChange={handleInputChange}
                  required
                  minLength={5}
                  maxLength={30}
                  className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="laboratory"
                  className="block text-sm font-medium mb-1"
                >
                  Laboratório
                </label>

                <input
                  type="text"
                  id="laboratory"
                  name="laboratory"
                  value={examData.laboratory}
                  onChange={handleInputChange}
                  required
                  minLength={5}
                  maxLength={30}
                  className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="documentUrl"
                  className="block text-sm font-medium mb-1"
                >
                  URL do Documento
                </label>

                <input
                  type="url"
                  id="documentUrl"
                  name="documentUrl"
                  value={examData.documentUrl}
                  onChange={handleInputChange}
                  placeholder="Ex: https://drive.google.com/..."
                  className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="results"
                  className="block text-sm font-medium mb-1"
                >
                  Resultados do Exame
                </label>

                <textarea
                  id="results"
                  name="results"
                  value={examData.results}
                  onChange={handleInputChange}
                  rows={3}
                  required
                  minLength={15}
                  maxLength={1000}
                  className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
                />
              </div>

              {/* Botões */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-cyan-700 text-white rounded-lg hover:bg-cyan-600 disabled:opacity-50 transition"
                >
                  {isSaving ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </>
        )}
      </Modal>
    </section>
  );
};

export default ExamsForm;
