import { useState, useEffect } from "react";
import axios from "axios";
import { FaUserAlt } from "react-icons/fa";
import { Link } from "react-router";

interface Patient {
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  birthdate?: string;
  healthInsurance?: string;
}

const PatientsList = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    const fetchPatients = async (): Promise<void> => {
      try {
        const response = await axios.get<Patient[]>(
          "http://localhost:3000/patients"
        );

        setPatients(response.data);
      } catch (error) {
        console.error(
          "Erro ao obter dados dos pacientes:",
          error
        );
      }
    };

    fetchPatients();
  }, []);

  const calculateAge = (
    birthdate?: string
  ): number | "-" => {
    if (!birthdate) {
      return "-";
    }

    // Divide a data brasileira: DD/MM/AAAA
    const [day, month, year] = birthdate.split("/");

    // Verifica se a data possui o formato esperado
    if (!day || !month || !year) {
      return "-";
    }

    //Isso acontece por uma particularidade do JavaScript: quando usamos new Date() passando ano, mês e dia, o mês é contado de 0 a 11, e não de 1 a 12.
    const birthdateDate = new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );

    const today = new Date();

    let age =
      today.getFullYear() -
      birthdateDate.getFullYear();

    const monthDiff =
      today.getMonth() -
      birthdateDate.getMonth();

    //se diferença entre meses (Hoje mês 10 - js é 9 .... e o cara nasceu em novembro 10 .. 9-10 = -1)
    // se o dia de hoje for menor que o dia de nascimento, a idade é diminuida

    console.log("hoje",today.getMonth())

    if (
      monthDiff < 0 ||
      (monthDiff === 0 &&
        today.getDate() < birthdateDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  console.log(calculateAge("11/12/1980"))

  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    setSearchTerm(event.target.value);
  };

  const filteredPatients = patients.filter((patient) =>
    [
      patient.fullName,
      patient.email,
      patient.phone,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white shadow rounded-2xl p-6 mt-8">
      <h2 className="text-xl font-semibold text-cyan-800 mb-4">
        Informações Rápidas de Pacientes
      </h2>

      {/* Campo de busca */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
        <label
          htmlFor="search"
          className="text-gray-700 font-medium"
        >
          Buscar Paciente:
        </label>

        <input
          type="text"
          id="search"
          value={searchTerm}
          onChange={handleSearchChange}
          placeholder="Digite o nome, email ou telefone"
          className="border rounded-lg px-3 py-2 w-full sm:w-80 focus:ring-2 focus:ring-cyan-600 outline-none"
        />
      </div>

      {/* Lista de pacientes */}
      {filteredPatients.length > 0 ? (
        <ul className="divide-y divide-gray-200">
          {filteredPatients.map((patient) => {
            const age = calculateAge(patient.birthdate);

            return (
              <li
                key={patient.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between py-4"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-cyan-100 text-cyan-700 p-3 rounded-full">
                    <FaUserAlt size={20} />
                  </div>

                  <div>
                    <p className="font-semibold text-gray-800">
                      {patient.fullName}
                    </p>

                    <p className="text-sm text-gray-600">
                      {patient.email}
                    </p>

                    <p className="text-sm text-gray-600">
                      {patient.phone}
                    </p>
                  </div>
                </div>

                <div className="text-sm text-gray-600 mt-2 sm:mt-0 text-right">
                  <p>
                    <strong>Idade:</strong>{" "}
                    {age}
                    {age !== "-" && " anos"}
                  </p>

                  <p>
                    <strong>Plano:</strong>{" "}
                    {patient.healthInsurance || "—"}
                  </p>

                  <Link
                    to={`/paciente/${patient.id}`}
                    className="text-cyan-700 font-semibold hover:underline"
                  >
                    Ver detalhes →
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-gray-500 text-center py-6">
          Nenhum paciente encontrado.
        </p>
      )}
    </div>
  );
};

export default PatientsList;
