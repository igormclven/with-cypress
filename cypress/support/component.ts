/// <reference types="cypress" />

import { mount } from "cypress/react";

import "../../src/app/globals.css";

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Monta un componente React con React 19.
       */
      mount: typeof mount;
    }
  }
}

Cypress.Commands.add("mount", mount);
