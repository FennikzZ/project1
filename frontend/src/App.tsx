import React from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { App as AntApp, ConfigProvider } from "antd";
import thTH from "antd/locale/th_TH";
import dayjs from "dayjs";
import "dayjs/locale/th";
import relativeTime from "dayjs/plugin/relativeTime";
import ConfigRoutes from "./routes";
import theme from "./theme";

dayjs.extend(relativeTime);
dayjs.locale("th");

const App: React.FC = () => {
  return (
    <ConfigProvider theme={theme} locale={thTH}>
      <AntApp>
        <Router>
          <ConfigRoutes />
        </Router>
      </AntApp>
    </ConfigProvider>
  );
};

export default App;
