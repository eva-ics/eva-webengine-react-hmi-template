import { StrictMode, useMemo } from "react";
import { createRoot } from "react-dom/client";
import "./sass/main.scss";

import { Eva } from "@eva-ics/webengine";
import {
  HMIApp,
  set_engine,
  get_engine,
  useEvaStateBlock,
  useEvaAPICall,
  ItemValue
} from "@eva-ics/webengine-react";
import type { LoginProps, FunctionLogout } from "@eva-ics/webengine-react";

const eva = new Eva();

// disable state updates by default, use state blocks to enable only items which are needed
eva.state_updates = false;
// disable for production
eva.debug = true;

// register global $eva variable for debugging and testing purposes
eva.register_globals();

// set the default engine for the React components
set_engine(eva);

const App = ({ logout }: { logout: FunctionLogout }) => {
  useEvaStateBlock(
    {
      name: "main",
      state_updates: ["#"]
    },
    []
  );

  // get the default engine
  const eva = get_engine()!;

  // example: if item OIDs are not known before, load list of items every 60 seconds
  const res = useEvaAPICall(
    { method: "item.state", params: { i: "#" }, update: 60 },
    []
  );

  const items = useMemo(() => {
    // if the items are loaded, ItemValue component updates their values in real-time
    return res?.data
      ? res.data.map((item: any, i: number) => {
          return (
            <tr key={i}>
              <td>{item.oid}</td>
              <td>
                <ItemValue oid={item.oid} />
              </td>
            </tr>
          );
        })
      : [];
  }, [res]);

  return (
    <div id="content">
      <h3>
        Logged in as: {eva.server_info?.aci.u}{" "}
        <a className="print-hidden" href="#" onClick={() => logout()}>
          Logout
        </a>
      </h3>
      <table className="main">
        <tr>
          <th>OID</th>
          <th>Value</th>
        </tr>
        {items}
      </table>
    </div>
  );
};

// for automatic login, additional config properties may be added
// see https://info.bma.ai/en/actual/eva-webengine/config.html for details
//
// make sure there is no "api_uri" in config.json when deployed to production
eva.load_config().then(() => {
  const login_props: LoginProps = {
    otp_issuer_name: "HMI Template",
    cache_login: true,
    cache_auth: true
  };
  createRoot(document.getElementById("root") as HTMLElement).render(
    <StrictMode>
      <HMIApp engine={eva} Dashboard={App} login_props={login_props} />
    </StrictMode>
  );
});
