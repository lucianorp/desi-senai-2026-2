

// import PatientsList from "../../components/PatientsList";

import ConsultsCounter from "../../components/counters/ConsultsCounter.tsx";
import ExamsCounter from "../../components/counters/ExamsCounter/index.tsx";
import PatientsCounter from "../../components/counters/PatientsCounter/index.tsx";
import PatientsList from "../../components/PatientsList/index.tsx";

const Dashboard = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-cyan-800 mb-6">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <ConsultsCounter/>
        <PatientsCounter/>
        <ExamsCounter/>
        {/* <PatientsCounter />
        <ConsultsCounter />
        <ExamsCounter /> */}
      </div>

      {/* Lista de pacientes logo abaixo dos contadores */}
      <PatientsList/>
    </div>
  );
};

export default Dashboard;

