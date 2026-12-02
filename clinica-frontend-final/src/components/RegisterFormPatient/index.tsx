import { useState } from "react";
import type {
  ChangeEvent,
  FocusEvent,
  FormEvent,
} from "react";
import axios from "axios";
import { IMaskInput } from "react-imask";
import { toast } from "react-toastify";

// 1. Tipagem do endereço
interface Address {
  cep: string;
  city: string;
  state: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  reference: string;
}

// 2. Tipagem dos dados do formulário
interface PatientFormData {
  fullName: string;
  gender: string;
  birthdate: string;
  cpf: string;
  rg: string;
  maritalStatus: string;
  phone: string;
  email: string;
  birthplace: string;
  emergencyContact: string;
  allergies: string;
  specialCare: string;
  healthInsurance: string;
  insuranceNumber: string;
  insuranceValidity: string;
  address: Address;
}

// 3. Tipagem da resposta do ViaCEP
interface ViaCepResponse {
  cep?: string;
  localidade?: string;
  uf?: string;
  logradouro?: string;
  complemento?: string;
  bairro?: string;
  erro?: boolean;
}

// 4. Função para criar o estado inicial do formulário
const createInitialFormData = (): PatientFormData => ({
  fullName: "",
  gender: "",
  birthdate: "",
  cpf: "",
  rg: "",
  maritalStatus: "",
  phone: "",
  email: "",
  birthplace: "",
  emergencyContact: "",
  allergies: "",
  specialCare: "",
  healthInsurance: "",
  insuranceNumber: "",
  insuranceValidity: "",
  address: {
    cep: "",
    city: "",
    state: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    reference: "",
  },
});

const RegisterFormPatient = () => {
  const [formData, setFormData] =
    useState<PatientFormData>(createInitialFormData);

  const [isSaving, setIsSaving] = useState<boolean>(false);

  // 5. Atualiza os campos comuns do formulário
  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ): void => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // 6. Atualiza campos que usam máscara
  const handleMaskedChange = (
    name: "cpf" | "phone" | "emergencyContact",
    value: string
  ): void => {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // 7. Atualiza os campos do endereço
  const handleAddressChange = (
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      address: {
        ...previous.address,
        [name]: value,
      },
    }));
  };

  // 8. Busca o endereço pelo CEP
  const fetchAddressData = async (
    cep: string
  ): Promise<void> => {
    try {
      const response = await axios.get<ViaCepResponse>(
        `https://viacep.com.br/ws/${cep}/json/`
      );

      const data = response.data;

      if (data.erro) {
        toast.error("CEP não encontrado.");
        return;
      }

      setFormData((previous) => ({
        ...previous,
        address: {
          ...previous.address,
          cep: data.cep || previous.address.cep,
          city: data.localidade || "",
          state: data.uf || "",
          street: data.logradouro || "",
          complement: data.complemento || "",
          neighborhood: data.bairro || "",
        },
      }));
    } catch (error) {
      console.error("Erro ao buscar endereço:", error);
      toast.error("Não foi possível consultar o CEP.");
    }
  };

  // 9. Consulta o CEP quando o usuário sai do campo
  const handleCepBlur = (
    event: FocusEvent<HTMLInputElement>
  ): void => {
    const cep = event.target.value.replace(/\D/g, "");

    if (cep.length === 8) {
      void fetchAddressData(cep);
    }
  };

  // 10. Envia o formulário
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();
    setIsSaving(true);

    try {
      await axios.post(
        "http://localhost:3000/patients",
        formData
      );

      toast.success("Paciente cadastrado com sucesso!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: true,
      });

      alert("Paciente cadastrado com sucesso!")

      setFormData(createInitialFormData());
    } catch (error) {
      console.error("Erro ao salvar paciente:", error);

      toast.error("Erro ao salvar os dados!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 text-gray-800"
      autoComplete="off"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Nome completo */}
        <div>
          <label
            htmlFor="fullName"
            className="block text-sm font-medium mb-1"
          >
            Nome Completo
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleInputChange}
            required
            className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
          />
        </div>

        {/* Gênero */}
        <div>
          <label
            htmlFor="gender"
            className="block text-sm font-medium mb-1"
          >
            Gênero
          </label>
          <select
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={handleInputChange}
            required
            className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
          >
            <option value="">Selecione</option>
            <option value="masculino">Masculino</option>
            <option value="feminino">Feminino</option>
            <option value="outro">Outro</option>
          </select>
        </div>

        {/* Data de nascimento */}
        <div>
          <label
            htmlFor="birthdate"
            className="block text-sm font-medium mb-1"
          >
            Data de Nascimento
          </label>
          <input
            type="date"
            id="birthdate"
            name="birthdate"
            value={formData.birthdate}
            onChange={handleInputChange}
            className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
          />
        </div>

        {/* CPF com máscara */}
        <div>
          <label
            htmlFor="cpf"
            className="block text-sm font-medium mb-1"
          >
            CPF
          </label>
          <IMaskInput
            id="cpf"
            mask="000.000.000-00"
            name="cpf"
            value={formData.cpf}
            onAccept={(value) =>
              handleMaskedChange("cpf", String(value))
            }
            required
            inputMode="numeric"
            className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
          />
        </div>

        {/* RG */}
        <div>
          <label
            htmlFor="rg"
            className="block text-sm font-medium mb-1"
          >
            RG
          </label>
          <input
            type="text"
            id="rg"
            name="rg"
            value={formData.rg}
            onChange={handleInputChange}
            required
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Estado civil */}
        <div>
          <label
            htmlFor="maritalStatus"
            className="block text-sm font-medium mb-1"
          >
            Estado Civil
          </label>
          <select
            id="maritalStatus"
            name="maritalStatus"
            value={formData.maritalStatus}
            onChange={handleInputChange}
            required
            className="w-full border p-2 rounded-lg"
          >
            <option value="">Selecione</option>
            <option value="solteiro(a)">Solteiro(a)</option>
            <option value="casado(a)">Casado(a)</option>
            <option value="divorciado(a)">Divorciado(a)</option>
            <option value="viuvo(a)">Viúvo(a)</option>
          </select>
        </div>

        {/* Telefone com máscara */}
        <div>
          <label
            htmlFor="phone"
            className="block text-sm font-medium mb-1"
          >
            Telefone
          </label>
          <IMaskInput
            id="phone"
            mask="(00) 00000-0000"
            name="phone"
            value={formData.phone}
            onAccept={(value) =>
              handleMaskedChange("phone", String(value))
            }
            inputMode="numeric"
            className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
          />
        </div>

        {/* Contato de emergência com máscara */}
        <div>
          <label
            htmlFor="emergencyContact"
            className="block text-sm font-medium mb-1"
          >
            Contato de Emergência
          </label>
          <IMaskInput
            id="emergencyContact"
            mask="(00) 00000-0000"
            name="emergencyContact"
            value={formData.emergencyContact}
            onAccept={(value) =>
              handleMaskedChange(
                "emergencyContact",
                String(value)
              )
            }
            inputMode="numeric"
            className="w-full border p-2 rounded-lg focus:ring-2 focus:ring-cyan-600 outline-none"
          />
        </div>

        {/* E-mail */}
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium mb-1"
          >
            E-mail
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Naturalidade */}
        <div>
          <label
            htmlFor="birthplace"
            className="block text-sm font-medium mb-1"
          >
            Naturalidade
          </label>
          <input
            type="text"
            id="birthplace"
            name="birthplace"
            value={formData.birthplace}
            onChange={handleInputChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Alergias */}
        <div>
          <label
            htmlFor="allergies"
            className="block text-sm font-medium mb-1"
          >
            Alergias
          </label>
          <input
            type="text"
            id="allergies"
            name="allergies"
            value={formData.allergies}
            onChange={handleInputChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Cuidados especiais */}
        <div>
          <label
            htmlFor="specialCare"
            className="block text-sm font-medium mb-1"
          >
            Cuidados Especiais
          </label>
          <input
            type="text"
            id="specialCare"
            name="specialCare"
            value={formData.specialCare}
            onChange={handleInputChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Convênio */}
        <div>
          <label
            htmlFor="healthInsurance"
            className="block text-sm font-medium mb-1"
          >
            Convênio
          </label>
          <input
            type="text"
            id="healthInsurance"
            name="healthInsurance"
            value={formData.healthInsurance}
            onChange={handleInputChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Número do convênio */}
        <div>
          <label
            htmlFor="insuranceNumber"
            className="block text-sm font-medium mb-1"
          >
            Número do Convênio
          </label>
          <input
            type="text"
            id="insuranceNumber"
            name="insuranceNumber"
            value={formData.insuranceNumber}
            onChange={handleInputChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Validade do convênio */}
        <div>
          <label
            htmlFor="insuranceValidity"
            className="block text-sm font-medium mb-1"
          >
            Validade do Convênio
          </label>
          <input
            type="date"
            id="insuranceValidity"
            name="insuranceValidity"
            value={formData.insuranceValidity}
            onChange={handleInputChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* CEP com máscara */}
        <div>
          <label
            htmlFor="cep"
            className="block text-sm font-medium mb-1"
          >
            CEP
          </label>
          <IMaskInput
            id="cep"
            mask="00000-000"
            name="cep"
            value={formData.address.cep}
            onAccept={(value) => {
              setFormData((previous) => ({
                ...previous,
                address: {
                  ...previous.address,
                  cep: String(value),
                },
              }));
            }}
            onBlur={handleCepBlur}
            inputMode="numeric"
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Rua */}
        <div>
          <label
            htmlFor="street"
            className="block text-sm font-medium mb-1"
          >
            Rua
          </label>
          <input
            type="text"
            id="street"
            name="street"
            value={formData.address.street}
            onChange={handleAddressChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Número do endereço */}
        <div>
          <label
            htmlFor="number"
            className="block text-sm font-medium mb-1"
          >
            Número
          </label>
          <input
            type="text"
            id="number"
            name="number"
            value={formData.address.number}
            onChange={handleAddressChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Referência */}
        <div>
          <label
            htmlFor="reference"
            className="block text-sm font-medium mb-1"
          >
            Referência
          </label>
          <input
            type="text"
            id="reference"
            name="reference"
            value={formData.address.reference}
            onChange={handleAddressChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Complemento */}
        <div>
          <label
            htmlFor="complement"
            className="block text-sm font-medium mb-1"
          >
            Complemento
          </label>
          <input
            type="text"
            id="complement"
            name="complement"
            value={formData.address.complement}
            onChange={handleAddressChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Bairro */}
        <div>
          <label
            htmlFor="neighborhood"
            className="block text-sm font-medium mb-1"
          >
            Bairro
          </label>
          <input
            type="text"
            id="neighborhood"
            name="neighborhood"
            value={formData.address.neighborhood}
            onChange={handleAddressChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Cidade */}
        <div>
          <label
            htmlFor="city"
            className="block text-sm font-medium mb-1"
          >
            Cidade
          </label>
          <input
            type="text"
            id="city"
            name="city"
            value={formData.address.city}
            onChange={handleAddressChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Estado */}
        <div>
          <label
            htmlFor="state"
            className="block text-sm font-medium mb-1"
          >
            Estado
          </label>
          <input
            type="text"
            id="state"
            name="state"
            value={formData.address.state}
            onChange={handleAddressChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>
      </div>

      {/* Botão de envio */}
      <div className="flex justify-end gap-3 pt-4">
        <button
          type="submit"
          disabled={isSaving}
          className="px-4 py-2 bg-cyan-700 text-white rounded-lg hover:bg-cyan-600 disabled:opacity-50"
        >
          {isSaving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </form>
  );
};

export default RegisterFormPatient;